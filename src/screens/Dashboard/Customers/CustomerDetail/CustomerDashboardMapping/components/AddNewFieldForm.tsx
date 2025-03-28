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
import {AddNewFieldSoilData} from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/AddNewFieldSoilData';

export const AddNewFieldForm = (props: {
  onClose: any;
  drawnPolygon: any;
  farmId: any;
}) => {
  const {onClose, drawnPolygon, farmId} = props;
  const [produce, setProduce] = useState<Array<IProduce>>([]);
  const [varieties, setVarieties] = useState<Array<IGenericType>>([]);
  const [selectedProduce, setSelectedProduce] = useState<IProduce | null>(null);
  const [selectedVariety, setSelectedVariety] = useState<IGenericType | null>(
    null,
  );
  const [soilDataStep, setSoilDataStep] = useState(false);
  const [soilData, setSoilData] = useState<IPolygonSoilDataInput | null>(null);
  useEffect(() => {
    apiGetProduce().then((res) => {
      setProduce(res);
    });
  }, []);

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

  const handleChange =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({...prev, [field]: e.target.value}));
    };

  const handleProduceChange = (e: React.ChangeEvent<{value: unknown}>) => {
    const selected = produce.find((p) => p.id === e.target.value);
    setSelectedProduce(selected || null);
    setVarieties(selected?.variety || []);
    setForm((prev) => ({...prev, crop: selected?.name || ''}));
  };
  useEffect(() => {
    console.log(soilData);
    savePolygon();
  }, [soilData]);
  const savePolygon = async () => {
    const polygonData: IPolygonInput = {
      info: {
        hectares: drawnPolygon.size,
        produceId: selectedProduce?.id,
        variety: form.variety,
        plantedOn: form.plantingDate,
        plantPopulation: parseFloat(form.population),
        irrigation: form.irrigation,
        expectedYield: parseFloat(form.yield),
        fieldName:form.name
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
          exchangeableAcidity: parseFloat(soilData.exchangeableAcidity?.toString() || '0')
          }
        : undefined,
    };
    //   .getPath()
    //   .getArray()
    //   .map((latLng: any) => {
    //     return {lat: latLng.lat(), lng: latLng.lng()};
    //   }),
    apiSavePolygons(polygonData, farmId).then((res) => {
      console.log(res);
      handleClear();
      onClose();
    });
  };
  const handleVarietyChange = (e: React.ChangeEvent<{value: unknown}>) => {
    const selected = varieties.find((v) => v.id === e.target.value);
    setSelectedVariety(selected || null);
    setForm((prev) => ({...prev, variety: selected?.name || ''}));
  };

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
    setSelectedVariety(null);
    setVarieties([]);
  };

  return (
    <>
      {!soilDataStep ? (
        <Box
          p={3}
          borderRadius={12}
          boxShadow={1}
          bgcolor="#FAFAFA"
          maxWidth={600}
          margin="auto"
        >
          {/* Header */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h6" style={{fontWeight: 600}}>
              Add new field
            </Typography>
            {onClose && (
              <IconButton onClick={onClose}>
                <CloseIcon />
              </IconButton>
            )}
          </Box>

          {/* Form Fields */}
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
            {label: 'Expected yield', key: 'yield', placeholder: 'Enter yield'},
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
          ].map(
            ({
              label,
              key,
              placeholder,
              type,
              select,
              options,
              onChange,
            }: any) => (
              <Box key={key} mb={2}>
                <Typography
                  style={{fontSize: 14, fontWeight: 500, marginBottom: 4}}
                >
                  {label}
                </Typography>
                <TextField
                  variant="outlined"
                  placeholder={placeholder}
                  type={type || 'text'}
                  onChange={onChange || handleChange(key)}
                  fullWidth
                  size="small"
                  select={select}
                  InputProps={{
                    style: {backgroundColor: '#fff', borderRadius: 8},
                  }}
                >
                  {select &&
                    options.map((opt: any) => (
                      <MenuItem key={opt.id || opt} value={opt.id || opt}>
                        {opt.name || opt}
                      </MenuItem>
                    ))}
                </TextField>
              </Box>
            ),
          )}

          {/* Action buttons */}
          <Box
            mt={4}
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Button
              onClick={handleClear}
              style={{color: '#2D9B73', fontWeight: 600}}
            >
              Clear All
            </Button>
            <Box display="flex">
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
            </Box>
          </Box>
        </Box>
      ) : (
        <AddNewFieldSoilData
          onSubmit={(data) => setSoilData(data)}
          onCancel={() => setSoilDataStep(false)}
        />
      )}
    </>
  );
};
