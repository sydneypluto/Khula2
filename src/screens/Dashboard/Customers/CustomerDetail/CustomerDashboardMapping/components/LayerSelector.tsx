// LayerSelector.tsx
import React from 'react';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faTimes} from '@fortawesome/pro-regular-svg-icons';
import './LayerSelector.scss';

interface LayerOption {
  key: string;
  icon: React.ReactNode;
  label: string;
}

interface LayerSelectorProps {
  selectedLayer: LayerOption;
  onSelect: (layerKey: string) => void;
  onClose: () => void;
  layerOptions: LayerOption[];

  // NEW: a function to remove/cancel the current layer
  onRemoveLayer?: () => void;
}

const LayerSelector: React.FC<LayerSelectorProps> = ({
                                                       selectedLayer,
                                                       onSelect,
                                                       onClose,
                                                       layerOptions,
                                                       onRemoveLayer, // <-- new optional prop
                                                     }) => {
  return (
    <div className="layer-selector-container">
      <div className="layer-selector-header">
        <div className="layer-title">Layers</div>
        <button className="close-button" onClick={onClose}>
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>

      <div className="layer-grid">
        {layerOptions?.map((layer) => {
          const isSelected = layer.key === selectedLayer.key;
          return (
            <button
              key={layer.key}
              className={`layer-button ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelect(layer.key)}
            >
              <div className="icon-bg">{layer.icon}</div>
              <div className="layer-label">{layer.label}</div>
            </button>
          );
        })}
      </div>

      {/* NEW: Remove/cancel layer button */}
      {onRemoveLayer && (
        <button
          className="remove-layer-button"
          onClick={() => {
            onRemoveLayer();
            onClose(); // also close the layer selector if you want
          }}
        >
          Remove Layer
        </button>
      )}
    </div>
  );
};

export default LayerSelector;
