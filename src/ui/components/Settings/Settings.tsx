import { SettingOutlined } from '@ant-design/icons';
import { Button, Flex, InputNumber, Modal, Typography } from 'antd';
import { useState, useEffect } from 'react';

const VALIDATION = {
  floors: {
    min: 3,
  },
  elevators: {
    min: 1,
    max: 9,
  },
  speed: {
    min: 1,
  },
};

export interface SettingsConfig {
  floorsCount: number;
  elevatorsCount: number;
  elevatorsSpeed: number;
}

interface SettingsProps {
  initialConfig: SettingsConfig;
  onApply: (config: SettingsConfig) => void;
}

export const Settings = ({ initialConfig, onApply }: SettingsProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempConfig, setTempConfig] = useState<SettingsConfig>(initialConfig);

  useEffect(() => {
    if (isOpen) {
      setTempConfig(initialConfig);
    }
  }, [isOpen, initialConfig]);

  const handleFloorChange = (value: number | null): void => {
    if (value === null || value < VALIDATION.floors.min) {
      return;
    }
    setTempConfig((prev) => ({ ...prev, floorsCount: value }));
  };

  const handleElevatorsChange = (value: number | null): void => {
    if (
      value === null ||
      value < VALIDATION.elevators.min ||
      value > VALIDATION.elevators.max
    ) {
      return;
    }
    setTempConfig((prev) => ({ ...prev, elevatorsCount: value }));
  };

  const handleElevatorSpeedChange = (value: number | null): void => {
    if (value === null || value < VALIDATION.speed.min) {
      return;
    }
    setTempConfig((prev) => ({ ...prev, elevatorsSpeed: value }));
  };

  const isFloorsCountInvalid = tempConfig.floorsCount < VALIDATION.floors.min;
  const isElevatorsCountInvalid =
    tempConfig.elevatorsCount < VALIDATION.elevators.min ||
    tempConfig.elevatorsCount > VALIDATION.elevators.max;
  const isElevatorsSpeedInvalid =
    tempConfig.elevatorsSpeed < VALIDATION.speed.min;

  const handleOk = () => {
    onApply(tempConfig);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setIsOpen(false);
  };

  return (
    <>
      <Button
        type="primary"
        icon={<SettingOutlined />}
        onClick={() => setIsOpen(true)}
        size="large"
      >
        Settings
      </Button>

      <Modal
        title="Building Settings"
        open={isOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        okText="Apply"
        cancelText="Cancel"
        centered
      >
        <Flex vertical gap="large" style={{ padding: '16px 0' }}>
          <Flex vertical gap="small">
            <Typography.Text strong>Number of floors</Typography.Text>
            <InputNumber
              value={tempConfig.floorsCount}
              onChange={handleFloorChange}
              min={VALIDATION.floors.min}
              status={isFloorsCountInvalid ? 'error' : undefined}
              style={{ width: '100%' }}
              size="large"
            />
          </Flex>

          <Flex vertical gap="small">
            <Typography.Text strong>Number of elevators</Typography.Text>
            <InputNumber
              value={tempConfig.elevatorsCount}
              onChange={handleElevatorsChange}
              min={VALIDATION.elevators.min}
              max={VALIDATION.elevators.max}
              status={isElevatorsCountInvalid ? 'error' : undefined}
              style={{ width: '100%' }}
              size="large"
            />
          </Flex>

          <Flex vertical gap="small">
            <Typography.Text strong>
              Elevator speed (seconds per floor)
            </Typography.Text>
            <InputNumber
              value={tempConfig.elevatorsSpeed}
              onChange={handleElevatorSpeedChange}
              min={VALIDATION.speed.min}
              status={isElevatorsSpeedInvalid ? 'error' : undefined}
              style={{ width: '100%' }}
              size="large"
            />
          </Flex>
        </Flex>
      </Modal>
    </>
  );
};
