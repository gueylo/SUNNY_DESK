import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function Settings() {
  const { accentColor, changeAccent, availableAccents } = useTheme();

  return (
    <div style={{ padding: '40px', flex: 1, overflowY: 'auto' }}>
      <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '40px' }}>Settings</h2>
      
      <div style={{ marginBottom: '40px' }}>
        <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '20px' }}>App Theme Color</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>Choose an accent color for the app interface.</p>
        
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {Object.keys(availableAccents).map((key) => {
            const hex = availableAccents[key];
            const isSelected = accentColor === key;
            
            return (
              <div 
                key={key}
                onClick={() => changeAccent(key)}
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  backgroundColor: hex,
                  cursor: 'pointer',
                  border: isSelected ? '4px solid #ffffff' : '4px solid transparent',
                  boxShadow: isSelected ? `0 0 15px ${hex}` : 'none',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {isSelected && (
                  <div style={{ width: '12px', height: '12px', backgroundColor: '#fff', borderRadius: '50%' }} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
