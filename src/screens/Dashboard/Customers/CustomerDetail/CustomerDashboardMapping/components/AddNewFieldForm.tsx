import React, {useEffect, useState} from 'react';
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  TextField,
  Typography,
  Tooltip,
} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import HelpOutlineIcon from '@material-ui/icons/HelpOutline';
import {
  IGenericType,
  IPolygonInput,
  IPolygonSoilDataInput,
  IProduce,
} from 'constants/interfaces';
import {apiGetProduce, apiSavePolygons} from 'constants/Api';
import {AddNewFieldSoilData, ISoilData} from
    'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/AddNewFieldSoilData';

/**
 * Props:
 * - onClose: callback to close the form
 * - drawnPolygon: { size, coordinates } that we store from the partial shape
 * - farmId
 * - onRemoveDraftPolygon: optional callback you can call once the user truly wants
 *   to remove or save that shape from the map. We'll define this in the parent
 *   so the parent can do `draftPolygon.setMap(null)` if desired.
 */
interface IAddNewFieldFormProps {
  onClose: () => void;
  drawnPolygon: {size: number; coordinates: Array<{lat: number; lng: number}>};
  farmId: number;
  onRemoveDraftPolygon?: () => void;  // optional
}

export const AddNewFieldForm: React.FC<IAddNewFieldFormProps> = ({
                                                                   onClose,
                                                                   drawnPolygon,
                                                                   farmId,
                                                                   onRemoveDraftPolygon,
                                                                 }) => {

  // Full produce list and variety
  const [produce, setProduce] = useState<IProduce[]>([]);
  const [varieties, setVarieties] = useState<IGenericType[]>([]);
  const [selectedProduce, setSelectedProduce] = useState<IProduce | null>(null);

  // Step toggle for soil data
  const [soilDataStep, setSoilDataStep] = useState(false);

  // The soil data (if any) that the user has added
  const [soilData, setSoilData] = useState<IPolygonSoilDataInput | null>(null);

  // The main form fields
  const [form, setForm] = useState({
    name: '',
    crop: '',
    variety: '',
    plantingDate: '',
    population: '',
    irrigation: '',
    yield: '',
    buyer: '',
    funder: '',
  });

  // On mount, fetch produce
  useEffect(() => {
    apiGetProduce().then((res) => {
      setProduce(res);
    });
  }, []);

  // If produce changes
  const handleProduceChange = (e: React.ChangeEvent<{value: unknown}>) => {
    const selected = produce.find((p) => p.id === e.target.value);
    setSelectedProduce(selected || null);
    setVarieties(selected?.variety || []);
    setForm((prev) => ({...prev, crop: selected?.name || ''}));
  };

  // If variety changes
  const handleVarietyChange = (e: React.ChangeEvent<{value: unknown}>) => {
    const found = varieties.find((v) => v.id === e.target.value);
    setForm((prev) => ({...prev, variety: found?.name || ''}));
  };

  // local handleChange for textfields
  const handleChange = (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({...prev, [field]: e.target.value}));
    };

  // Basic required check
  const isFormValid = (): boolean => {
    const {
      name, crop, plantingDate, population, irrigation, yield: yieldVal
    } = form;
    return (
      name.trim() &&
      crop.trim() &&
      plantingDate.trim() &&
      population.trim() &&
      irrigation.trim() &&
      yieldVal.trim()
    ) ? true : false;
  };

  // onSave => do the actual API call
  const handleSavePolygon = async () => {
    if (!isFormValid()) return;

    const polygonData: IPolygonInput = {
      info: {
        fieldName: form.name,
        hectares: drawnPolygon.size,
        produceId: selectedProduce?.id,
        variety: form.variety,
        plantedOn: form.plantingDate,
        plantPopulation: parseFloat(form.population),
        irrigation: form.irrigation,
        expectedYield: parseFloat(form.yield),
        // buyer: form.buyer,
        // funder: form.funder,
      },
      coordinates: drawnPolygon.coordinates,
      soilData: soilData
        ? {
          soilType: soilData.soilType,
          pH: parseFloat(soilData.pH?.toString() || '0'),
          P: parseFloat(soilData.P?.toString() || '0'),
          K: parseFloat(soilData.K?.toString() || '0'),
          Ca: parseFloat(soilData.Ca?.toString() || '0'),
          Mg: parseFloat(soilData.Mg?.toString() || '0'),
          Na: parseFloat(soilData.Na?.toString() || '0'),
          cations: parseFloat(soilData.cations?.toString() || '0'),
          exchangeableAcidity: parseFloat(soilData.exchangeableAcidity?.toString() || '0'),
        }
        : undefined,
    };

    try {
      const result = await apiSavePolygons(polygonData, farmId);
      console.log('Polygon saved!', result);

      // Now that it's truly saved, we can remove the polygon from the map if you want
      onRemoveDraftPolygon?.();

      // clear the form
      handleClear();
      onClose();
    } catch (err) {
      console.error('Error saving polygon:', err);
      // Show some error if needed
    }
  };

  // Clear all
  const handleClear = () => {
    setForm({
      name: '',
      crop: '',
      variety: '',
      plantingDate: '',
      population: '',
      irrigation: '',
      yield: '',
      buyer: '',
      funder: '',
    });
    setSelectedProduce(null);
    setVarieties([]);
    setSoilData(null);
    setSoilDataStep(false);
  };

  return (
    <>
      {soilDataStep ? (
        <AddNewFieldSoilData
          // pass any existing soilData so we can "edit" if user re‑opens
          initialSoilData={soilData || {}}
          onSubmit={(data) => {
            // user hits "Add" on the soil step
            setSoilData({
              // unify the data shape
              soilType: data.soilType,
              pH: data.pH,
              P: data.P,
              K: data.K,
              Ca: data.Ca,
              Mg: data.Mg,
              Na: data.Na,
              cations: data.cations,
              exchangeableAcidity: data.exchangeableAcidity,
            });
            setSoilDataStep(false);
          }}
          onCancel={() => setSoilDataStep(false)}
        />
      ) : (
        <Box p={3} borderRadius={12} boxShadow={1} bgcolor="#FAFAFA" maxWidth={800} margin="auto">
          {/* Header */}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" style={{fontWeight: 600}}>
              Add new field
            </Typography>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Fields */}
          {[
            {label: 'Field name', key: 'name', placeholder: 'Enter name'},
            {
              label: 'Crop planted',
              key: 'crop',
              placeholder: 'Enter crop',
              select: true,
              options: produce,
              onChange: handleProduceChange,
            },
            {
              label: (
                <Box display="flex" alignItems="center">
                  Variety planted
                  <Tooltip title="Type of crop variety">
                    <HelpOutlineIcon fontSize="small" style={{marginLeft: 4}} />
                  </Tooltip>
                </Box>
              ),
              key: 'variety',
              placeholder: 'Enter variety',
              select: true,
              options: varieties,
              onChange: handleVarietyChange,
            },
            {label: 'Planting date', key: 'plantingDate', type: 'date'},
            {
              label: 'Plant population',
              key: 'population',
              placeholder: 'Enter population',
            },
            {
              label: 'Irrigation',
              key: 'irrigation',
              select: true,
              options: ['None', 'Drip', 'Sprinkler'],
            },
            {
              label: 'Expected yield',
              key: 'yield',
              placeholder: 'Enter yield',
            },
            {
              label: 'Buyer',
              key: 'buyer',
              select: true,
              options: ['Buyer A', 'Buyer B'],
            },
            {
              label: 'Funder',
              key: 'funder',
              select: true,
              options: ['Funder A', 'Funder B'],
            },
          ].map(({label, key, placeholder, type, select, options, onChange}) => (
            <Box key={key} mb={2}>
              <Typography style={{fontSize: 14, fontWeight: 500, marginBottom: 4}}>
                {label}
              </Typography>
              <TextField
                variant="outlined"
                placeholder={placeholder}
                type={type || 'text'}
                value={(form as any)[key]}  // ensure we track value
                onChange={onChange || handleChange(key)}
                fullWidth
                size="small"
                select={Boolean(select)}
                InputProps={{ style: { backgroundColor: '#fff', borderRadius: 8 } }}
              >
                {select &&
                  options?.map((opt: any) => (
                    <MenuItem key={opt.id || opt} value={opt.id || opt}>
                      {opt.name || opt}
                    </MenuItem>
                  ))}
              </TextField>
            </Box>
          ))}

          {/* Buttons */}
          <Box mt={4} display="flex" justifyContent="space-between" alignItems="center">
            <Button onClick={handleClear} style={{ color: '#2D9B73', fontWeight: 600 }}>
              Clear All
            </Button>

            <Box display="flex" >
              <Button
                onClick={() => setSoilDataStep(true)}
                variant="outlined"
                style={{
                  borderRadius: 24,
                  padding: '6px 18px',
                  borderColor: '#ccc',
                  backgroundColor: '#f9f9f9',
                }}
              >
                Add soil data
              </Button>

              <Button
                onClick={handleSavePolygon}
                variant="contained"
                style={{
                  borderRadius: 24,
                  padding: '6px 18px',
                  backgroundColor: isFormValid() ? '#2D9B73' : '#ccc',
                  color: '#fff',
                  fontWeight: 600,
                }}
                disabled={!isFormValid()}
              >
                Save
              </Button>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
};
