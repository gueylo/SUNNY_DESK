use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Value};
use std::net::SocketAddr;
use tauri::{AppHandle, Emitter};
use tokio::net::{TcpListener, UdpSocket};
use tokio::sync::broadcast;
use tokio_tungstenite::accept_async;

pub struct SyncState {
    pub pin: String,
    pub port: u16,
    pub ip: String,
}

pub async fn start_mobile_sync(
    app_handle: AppHandle,
    mut rx_state_updates: tokio::sync::mpsc::Receiver<String>,
) -> SyncState {
    let port = 45000;
    let pin = format!("{:05}", rand::random::<u32>() % 100000);
    let ip = local_ip_address::local_ip().unwrap().to_string();

    let listener = TcpListener::bind(format!("0.0.0.0:{}", port))
        .await
        .unwrap();

    // Broadcast channel for sending state updates from Tauri to mobile devices
    let (tx, _rx) = broadcast::channel::<String>(16);
    let tx_clone = tx.clone();

    // Forward from mpsc to broadcast
    tokio::spawn(async move {
        while let Some(state) = rx_state_updates.recv().await {
            let msg = json!({
                "type": "state_update",
                "state": serde_json::from_str::<Value>(&state).unwrap_or(Value::Null)
            })
            .to_string();
            let _ = tx_clone.send(msg);
        }
    });

    let tx_for_ws = tx.clone();
    let app_clone = app_handle.clone();
    let pin_clone = pin.clone();

    // Spawn WebSocket Server
    tokio::spawn(async move {
        while let Ok((stream, _)) = listener.accept().await {
            let app = app_clone.clone();
            let mut rx = tx_for_ws.subscribe();
            let pin_expect = pin_clone.clone();

            tokio::spawn(async move {
                if let Ok(mut ws_stream) = accept_async(stream).await {
                    let mut authenticated = false;

                    loop {
                        tokio::select! {
                            msg = ws_stream.next() => {
                                match msg {
                                    Some(Ok(msg)) => {
                                        if let Ok(text) = msg.to_text() {
                                            if let Ok(data) = serde_json::from_str::<Value>(text) {
                                                if data["type"] == "authenticate" {
                                                    if data["pin"] == pin_expect {
                                                        authenticated = true;
                                                        let _ = ws_stream.send(tokio_tungstenite::tungstenite::Message::Text(r#"{"type":"authenticated","success":true}"#.to_string())).await;
                                                    } else {
                                                        let _ = ws_stream.send(tokio_tungstenite::tungstenite::Message::Text(r#"{"type":"authenticated","success":false,"error":"Invalid PIN"}"#.to_string())).await;
                                                        break;
                                                    }
                                                } else if data["type"] == "command" && authenticated {
                                                    let _ = app.emit("on-mobile-command", data);
                                                }
                                            }
                                        }
                                    }
                                    _ => break,
                                }
                            }
                            state_msg = rx.recv() => {
                                if authenticated {
                                    if let Ok(text) = state_msg {
                                        let _ = ws_stream.send(tokio_tungstenite::tungstenite::Message::Text(text)).await;
                                    }
                                }
                            }
                        }
                    }
                }
            });
        }
    });

    // Spawn UDP Beacon
    tokio::spawn(async move {
        let socket = UdpSocket::bind("0.0.0.0:0").await.unwrap();
        socket.set_broadcast(true).unwrap();
        loop {
            let _ = socket
                .send_to(b"SUNNY_DESKTOP_BEACON", "255.255.255.255:45001")
                .await;
            tokio::time::sleep(std::time::Duration::from_secs(3)).await;
        }
    });

    SyncState { pin, port, ip }
}
