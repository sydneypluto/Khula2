import React from 'react';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faSearch,
  faSlidersH,
  faRectangleHistory,
  faFileCirclePlus,
  faChevronRight,
} from '@fortawesome/pro-regular-svg-icons';

import {IPolygonData} from 'constants/interfaces';
import {FieldOverview} from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/FieldOverview';

import './FieldView.scss';

interface FieldViewProps {
  fields: IPolygonData[];
  farmName: string;

  /** The polygon selected on the map (to auto-open detail). */
  openPolygon?: IPolygonData | null;

  /**
   * The ID of the currently selected field, for highlighting in the list.
   * E.g. if the parent sets selectedFieldId={polygon.id}
   */
  selectedFieldId?: string | number | null;

  /**
   * Callback to notify the parent that a field was selected
   * (either from the list or from the map).
   */
  onSelectField?: (field: IPolygonData) => void;
}

/**
 * A small helper to convert "LOW", "MODERATE", or "HIGH"
 * into the user-facing text & styling you used before.
 */
function formatRiskLevel(risk: string | undefined): string {
  if (!risk) return 'No Data';
  const normalized = risk.trim().toLowerCase();  // trim and lowercase
  console.log('Risk check:', risk, '=>', normalized); // see EXACT text

  if (normalized.includes('low')) return 'Low';
  if (normalized.includes('moderate')) return 'Moderate';
  if (normalized.includes('high')) return 'High';
  return 'No Data';
}


export const FieldView: React.FC<FieldViewProps> = (props) => {
  const {
    fields,
    farmName,
    openPolygon,
    selectedFieldId,
    onSelectField,
  } = props;

  const [checked, setChecked] = React.useState<string[]>([]);
  const [viewField, setViewField] = React.useState<boolean>(false);
  const [fieldData, setFieldData] = React.useState<IPolygonData | null>(null);

  // Local search term
  const [searchTerm, setSearchTerm] = React.useState('');

  // If a new openPolygon arrives from the parent, open its details automatically
  React.useEffect(() => {
    if (openPolygon) {
      setFieldData(openPolygon);
      setViewField(true);
    }
  }, [openPolygon]);

  // Example toggle logic if you need to track "checked" fields
  const handleToggle = (value: IPolygonData) => (newChecked?: boolean) => {
    // omitted for brevity
  };

  // Filter fields by searchTerm (case-insensitive)
  const filteredFields = fields.filter((field) => {
    const fieldName = field?.info?.fieldName?.toLowerCase() || '';
    const cropName = field?.info?.produce?.name?.toLowerCase() || '';
    const term = searchTerm.toLowerCase();
    return fieldName.includes(term) || cropName.includes(term);
  });

  return (
    <div className="fieldview-container">
      {/* Top search for location */}
      <div className="my-custom-search-bar">
        <FontAwesomeIcon icon={faSearch} className="search-icon" />
        <input
          type="text"
          placeholder="Search location"
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {!viewField ? (
        <div className="fieldview-card">
          {/* Profile row */}
          <div className="profile-row">
            <img
              src="https://storage.googleapis.com/khula-farmer-profiles/clientProfile/1733162829241_.png"
              alt="profile"
              className="profile-image"
            />
            <div className="profile-farmname">{farmName}</div>
            <div className="online-indicator" />
          </div>

          {/* “View data log” + “Generate report” row */}
          <div className="icon-block-row">
            <div className="icon-block clickable">
              <div className="icon-bg">
                <FontAwesomeIcon icon={faRectangleHistory} className="icon" />
              </div>
              <div className="icon-label">View data log</div>
            </div>

            <div className="icon-block clickable">
              <div className="icon-bg">
                <FontAwesomeIcon icon={faFileCirclePlus} className="icon" />
              </div>
              <div className="icon-label">Generate report</div>
            </div>
          </div>

          {/* Field search */}
          <div className="field-search-container">
            <div className="field-search">
              <FontAwesomeIcon icon={faSearch} className="field-search-icon" />
              <input
                type="text"
                placeholder="Search field"
                className="field-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="field-search-tune-button">
              <FontAwesomeIcon icon={faSlidersH} />
            </button>
          </div>

          {/* Field list */}
          <div className="field-list">
            {filteredFields.map((field, index) => {
              const labelId = `checkbox-list-label-${index}`;
              const disabled = false;
              const fieldName = field?.info?.fieldName || String(index);
              const crop = field?.info?.produce?.name || '';
              const hectares = field?.info?.hectares || 10;
              const isChecked = checked.includes(fieldName);
              const isSelected = field?.id === selectedFieldId;

              return (
                <div
                  key={labelId}
                  className={
                    `field-list-item ` +
                    `${disabled ? 'disabled' : 'clickable'} ` +
                    `${isSelected ? 'field-selected' : ''}`
                  }
                  onClick={() => {
                    if (!disabled) {
                      setViewField(true);
                      setFieldData(field);
                      onSelectField?.(field); // highlight polygon on map
                    }
                  }}
                >
                  <div className="checkbox-wrapper">
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={isChecked}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleToggle(field)(e.target.checked);
                      }}
                    />
                    <span className="checkmark" />
                  </div>

                  <div className="field-name">
                    <strong>{field?.info?.fieldName ?? index}</strong> | {crop} {hectares} Ha
                  </div>

                  {!disabled && (
                    <div className="right-arrow">
                      <FontAwesomeIcon icon={faChevronRight} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="fieldview-card">
          {fieldData && (
            <FieldOverview
              name={fieldData?.info?.fieldName ?? 'No Field Name Found'}
              crop={fieldData?.info?.produce?.name ?? ''}
              areaHa={fieldData?.info?.hectares ?? 10}
              variety={fieldData?.info?.variety ?? 'None Specified'}
              planted="15 November 2023"
              population={fieldData?.info?.plantPopulation?.toString() ?? ''}
              irrigation={fieldData?.info?.irrigation ?? 'N/A'}
              yield={
                fieldData?.info?.expectedYield?.toString() + ' tons/ha' ?? ''
              }
              onBack={() => {
                setViewField(false);
                setFieldData(null);
              }}
              buyer="Pepsico"
              funder="ABSA"
              // Build the risks array from the last item in fieldData.risks
              // @ts-ignore
              risks={(() => {
                if (!fieldData.risks || fieldData.risks.length === 0) {
                  return [];
                }
                // Take the most recent risk entry
                const latestRisk = fieldData.risks[fieldData.risks.length - 1];
        // @ts-ignore
                return [
                  {
                    label: 'NDVI',
                    // @ts-ignore
                    level: formatRiskLevel(latestRisk.ndviRiskLevel),
                  },
                  {
                    label: 'Moisture',
                    // @ts-ignore
                    level: formatRiskLevel(latestRisk.moistureRiskLevel),
                  },
                  {
                    label: 'Chlorophyll',
                    // @ts-ignore
                    level: formatRiskLevel(latestRisk.clRiskLevel),
                  },
                ];
              })()}
            />
          )}
        </div>
      )}
    </div>
  );
};
