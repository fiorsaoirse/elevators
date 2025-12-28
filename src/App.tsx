import { ConfigProvider, Typography, theme } from 'antd';
import { useState } from 'react';

import { HouseComponent, HouseComponentProps } from './ui/components/House';
import { Settings } from './ui/components/Settings/Settings';
import type { SettingsConfig } from './ui/components/Settings/Settings';
import './App.scss';

const DEFAULT_CONFIG: HouseComponentProps = {
  floorsCount: 7,
  elevatorsCount: 1,
  elevatorsSpeed: 1,
};

function App() {
  const [config, setConfig] = useState<HouseComponentProps>(DEFAULT_CONFIG);

  const handleApply = (newConfig: SettingsConfig) => {
    setConfig(newConfig);
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 12,
        },
      }}
    >
      <div className="app">
        <header className="app__header">
          <div className="app__title">
            <span className="app__logo">🏢</span>
            <Typography.Title level={3} style={{ margin: 0, color: '#fff' }}>
              Elevator Simulator
            </Typography.Title>
          </div>
          <Settings initialConfig={config} onApply={handleApply} />
        </header>

        <main className="app__content">
          <HouseComponent {...config} />
        </main>
      </div>
    </ConfigProvider>
  );
}

export default App;
