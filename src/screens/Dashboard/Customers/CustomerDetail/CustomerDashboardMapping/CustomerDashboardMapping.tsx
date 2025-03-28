import React, {useEffect, useState, useRef} from 'react';
import {RouteComponentProps, Link} from 'react-router-dom';
import {Box, Typography, Breadcrumbs, Paper, Button} from '@material-ui/core';
import {Skeleton} from '@material-ui/lab';
import {connect} from 'react-redux';

import {
  ILayerResponse,
  IPolygonData,
  IPolygonInput,
  ISupplierUserProfile,
  IUser,
} from 'constants/interfaces';
import {apiGetNDVI, apiGetUser} from 'constants/Api';
import {
  GoogleMap,
  LoadScript,
  Polygon,
  DrawingManager,
} from '@react-google-maps/api';

import './CustomerDashboardMapping.scss';
import {GOOGLE_API_KEY} from 'constants/index';
import EcoIcon from '@material-ui/icons/Eco';
import LayersIcon from '@material-ui/icons/LayersOutlined';
import Add from '@material-ui/icons/Add';
import OpacityIcon from '@material-ui/icons/Opacity';
import CalendarIcon from '@material-ui/icons/CalendarToday';

import LayerSelector from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/LayerSelector';
import OverlayImage from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/OverlayImage';
import {MuiPickersUtilsProvider, Calendar} from '@material-ui/pickers';
import {isAfter, startOfDay} from 'date-fns';

import MomentUtils from '@date-io/moment';
import moment, {Moment} from 'moment';
import {FieldView} from './components/FieldView';
import {
  AddNewFieldForm
} from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/AddNewFieldForm';

interface MatchParams {
  customerUserId: string;
}

interface CustomerDashboardProps extends RouteComponentProps<MatchParams> {
  user: ISupplierUserProfile;
}



function parseLatLong(latLong?: string) {
  if (!latLong) return {lat: -29.0, lng: 25.0};
  const parts = latLong.split(',');
  if (parts.length >= 2) {
    const lat = parseFloat(parts[0].trim());
    const lng = parseFloat(parts[1].trim());
    if (!isNaN(lat) && !isNaN(lng)) {
      return {lat, lng};
    }
  }
  return {lat: -29.0, lng: 25.0};
}

const layerOptions = [
  {key: 'risk', icon: <EcoIcon />, label: 'Risk'},
  {key: 'ndvi', icon: <EcoIcon />, label: 'NDVI'},
  {key: 'chlorophyll', icon: <EcoIcon />, label: 'Chlorophyll'},
  {key: 'moisture1', icon: <OpacityIcon />, label: 'Moisture'},
  {key: 'ndvi2', icon: <EcoIcon />, label: 'NDVI'},
  {key: 'moisture2', icon: <OpacityIcon />, label: 'Moisture'},
];

function CustomerDashboardMapping(props: CustomerDashboardProps) {
  const {customerUserId} = props.match.params;
  const mapRef = useRef<google.maps.Map | null>(null);
  const [drawingMode, setDrawingMode] =
    useState<google.maps.drawing.OverlayType | null>(null);
  const [selectedLayer, setSelectedLayer] = useState(layerOptions[0]);
  const [showLayerSelector, setShowLayerSelector] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [customerData, setCustomerData] = useState<IUser | null>(null);
  const [showLayers, setShowLayers] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<Moment | null>(null);
  const [endDate, setEndDate] = useState<Moment | null>(null);
  const [datesOpen, setDatesOpen] = useState<boolean>(false);
  const [mapCoords, setMapCoords] = useState<{lat: number; lng: number}>({
    lat: -29.0,
    lng: 25.0,
  });
  const [polygons, setPolygons] = useState<IPolygonData[]>([]);
  const [ndviData, setNdviData] = useState<ILayerResponse[]>([]);
  const [addNewFieldFormOpen, setAddNewFieldFormOpen] = useState<boolean>(false);
  const [drawnPolygons, setDrawnPolygons] = useState<any>([]);
  const onPolygonComplete = (polygon: any) => {
    const polygonPath=polygon.getPath()
    const areaInSqMeters = google.maps.geometry.spherical.computeArea(polygonPath);
    const areaInHectares = areaInSqMeters / 10000;
    // @ts-ignore
    const path = polygonPath
      .getArray()
      .map((latLng: any) => {
        return {lat: latLng.lat(), lng: latLng.lng()};
      });
    setDrawnPolygons({
      size: areaInHectares,
      coordinates: path,
    })
    setAddNewFieldFormOpen(true)

  };
  const handleLayerSelect = (key: string) => {
    setSelectedLayer(
      layerOptions.find((option) => option.key === key) ?? layerOptions[0],
    );
    getMapLayers();
  };

  const isInRange = (date: Moment) => {
    if (!startDate || !endDate) return false;

    const day = date.toDate(); // Convert Moment to Date

    return (
      isAfter(day, startOfDay(startDate.toDate())) &&
      isAfter(startOfDay(endDate.toDate()), day)
    );
  };
  const isStartOrEnd = (date: Moment) => {
    return (
      (startDate && date.isSame(startDate, 'day')) ||
      (endDate && date.isSame(endDate, 'day'))
    );
  };
  const handleDateChange = (date: Moment | null) => {
    if (!date) return; // prevent crash on null

    if (!startDate || (startDate && endDate)) {
      setStartDate(date);
      setEndDate(null);
    } else if (startDate && !endDate) {
      if (date.isBefore(startDate)) {
        setEndDate(startDate);
        setStartDate(date);
      } else {
        setEndDate(date);
      }
    }
  };

  const handleApplyDates = () => {
    setDatesOpen(false);
    console.log('Apply range:', {startDate, endDate});
  };
  const handleCancelDates = () => {
    setDatesOpen(false);
    setStartDate(null);
    setEndDate(null);
  };

  useEffect(() => {
    setIsLoading(true);
    apiGetUser(customerUserId)
      .then((fetchedUser) => {
        setCustomerData(fetchedUser);
        if (fetchedUser?.farmer?.farm?.latLong) {
          const coords = parseLatLong(fetchedUser.farmer.farm.latLong);
          setMapCoords(coords);
          setPolygons(fetchedUser.farmer.farm.fields ?? []);
        }
      })
      .catch((err) => {
        console.error('Error fetching user', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [customerUserId]);

  const getMapLayers = async () => {
    try {
      if (polygons.length > 0) {
        await Promise.all([
          apiGetNDVI(
            new Date(startDate?.toDate() || moment().toDate())
              .toISOString()
              .split('T')[0],
            new Date(endDate?.toDate() || moment().toDate())
              .toISOString()
              .split('T')[0],
            polygons.map((item) => {
              return {
                coordinates: item.coordinates,
              };
            }),
          ).then((response) => {
            setNdviData(response);
            setShowLayers(true);
            console.log(response);
          }),
        ]);
      }
    } catch (e) {
      console.error('Error fetching map layers', e);
    }
  };
  const fieldNames = [
    'North Field',
    'Duck Pond Pasture',
    'Fox Den Field',
    'Lower Valley Field',
    'Potato Field 2',
    'Potato Field 1',
    'Field 7',
    'Field 7',
    'Field 7',
  ];
  console.log('polygons', polygons);
  const farmName = customerData?.farmer?.farm?.name || 'Farm Name';

  // Render
  return (
    <Box className="customer-dashboard-container-mapping">
      {/* Breadcrumb */}
      <Box mb={2} className="breadcrumb-row">
        <Breadcrumbs aria-label="breadcrumb">
          <Link
            to="/customers"
            style={{textDecoration: 'none', color: '#267373'}}
          >
            Farmers
          </Link>
          <Link
            to={`/customers/dashboard/${customerUserId}`}
            style={{textDecoration: 'none', color: '#267373'}}
          >
            <Typography>{farmName}</Typography>
          </Link>
          <Typography color="textPrimary" style={{fontWeight: 700}}>
            Mapping
          </Typography>
        </Breadcrumbs>
      </Box>

      {/* Main Grid */}
      <Box className="dashboard-grid">
        {/* PROFILE SECTION */}
        {/* MAP SECTION - no padding, map is 100% flush */}
        <Box className="map-section card-section no-padding">
          {isLoading ? (
            <Skeleton variant="rect" width="100%" height={180} />
          ) : (
            <Box className="mini-map-container">
              <LoadScript
                googleMapsApiKey={GOOGLE_API_KEY}
                libraries={['drawing', 'geometry', 'places']}
              >
                <GoogleMap
                  mapContainerStyle={{width: '100%', height: '100%'}}
                  zoom={15}
                  center={mapCoords}
                  mapTypeId="satellite"
                  onLoad={(map) => {
                    mapRef.current = map;
                  }}
                  options={{
                    streetViewControl: false,
                    fullscreenControl: false,
                    mapTypeControl: false,
                    zoomControl: false, // optional – keep if you want zoom buttons
                    mapTypeId: 'satellite',
                    scaleControl: false, // Disable scale bar
                    rotateControl: false, // Disable rotate control
                    panControl: false,
                    disableDefaultUI: true,
                  }}
                >
                  <DrawingManager
                    drawingMode={drawingMode}
                    options={{
                      drawingControl: false,
                      polygonOptions: {
                        fillColor: 'lightblue',
                        fillOpacity: 0.4,
                        strokeColor: 'blue',
                        strokeOpacity: 0.8,
                        strokeWeight: 2,
                        clickable: true,
                        editable: true,
                      },
                    }}
                    onPolygonComplete={onPolygonComplete}
                  />
                  {polygons.map((polygon: any, index: number) => (
                    <>
                      {!showLayers ? (
                        <Polygon
                          key={polygon.id || index}
                          paths={polygon.coordinates}
                          options={{
                            fillColor: 'lightblue',
                            fillOpacity: 0.4,
                            strokeColor: 'blue',
                            strokeOpacity: 0.8,
                            strokeWeight: 2,
                            clickable: true,
                            editable: true,
                          }}
                        />
                      ) : (
                        <>
                          {ndviData.length > 0 && (
                            <OverlayImage
                              key={polygon.id || index}
                              polygonPaths={polygon.coordinates}
                              url={ndviData[index].url}
                            />
                          )}
                        </>
                      )}
                    </>
                  ))}
                </GoogleMap>
              </LoadScript>
              {/* Search Bar */}
              <Box
                className="map-search-box"
                style={{position: 'absolute', top: 20, left: 20, zIndex: 10}}
              >
                <FieldView
                  fields={polygons}
                  farmName={customerData?.farmer?.farm?.name || ''}
                />
              </Box>
              <Box className={'bottom-middle-box'}>
                <Button
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingInline: 10,
                    borderRadius: 10,
                    background:
                      drawingMode == 'polygon' ? '#E7E5E4' : '#ACECCE',
                  }}
                >
                  <Add />
                  <Typography>Add data</Typography>
                </Button>

                <Button
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingInline: 10,
                    borderRadius: 10,
                    background:
                      drawingMode == 'polygon' ? '#ACECCE' : '#E7E5E4',
                  }}
                  onClick={() =>
                    setDrawingMode(
                      drawingMode == google.maps.drawing.OverlayType.POLYGON
                        ? null
                        : google.maps.drawing.OverlayType.POLYGON,
                    )
                  }
                >
                  <Add />
                  <Typography>Add field</Typography>
                </Button>
              </Box>
              <Box className="bottom-right-box">
                <Box
                  display={'flex'}
                  flexDirection={'row'}
                  alignItems={'flex-end'}
                >
                  {showLayerSelector && (
                    <LayerSelector
                      selectedLayer={selectedLayer}
                      onSelect={(key: string) => handleLayerSelect(key)}
                      onClose={() => setShowLayerSelector(false)}
                      layerOptions={layerOptions}
                    />
                  )}

                  <Box
                    style={{
                      marginLeft: 8,
                      background: 'white',
                      borderRadius: 20,
                    }}
                    onClick={() => setShowLayerSelector(!showLayerSelector)}
                  >
                    <LayersIcon htmlColor={'black'} fontSize={'large'} />
                  </Box>
                </Box>
              </Box>
              {/* Top Right Controls */}
              <Box
                style={{
                  position: 'absolute',
                  top: 20,
                  right: 20,
                  zIndex: 10,
                  gap: 8,
                }}
              >
                {
                  addNewFieldFormOpen&&
                  <AddNewFieldForm
                    onClose={() => setAddNewFieldFormOpen(false)}
                    drawnPolygon={drawnPolygons}
                    farmId={customerData?.farmer?.farm?.id}
                  />
                }
                <Paper>
                  <Button onClick={() => setDatesOpen(!datesOpen)}>
                    <CalendarIcon fontSize={'small'} />

                    <Typography>
                      {startDate
                        ? `${startDate.format('D/MMM/YYYY')} - ${
                            endDate?.format('D/MMM/YYYY') ?? 'Select end date'
                          }`
                        : 'Select date range'}
                    </Typography>
                  </Button>
                </Paper>
                <div
                  style={{
                    padding: '8px 30px',
                    display: 'flex',
                    flexDirection: 'row',
                    borderRadius: 20,
                  }}
                >
                  <MuiPickersUtilsProvider utils={MomentUtils}>
                    {datesOpen && (
                      <Paper
                        elevation={4}
                        style={{
                          padding: 16,
                          borderRadius: 16,
                          width: 320,
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          style={{fontWeight: 600, marginBottom: 8}}
                        >
                          Select a date range
                        </Typography>

                        <Calendar
                          date={startDate || moment()}
                          onChange={handleDateChange}
                          renderDay={(
                            day,
                            selectedDate,
                            isInCurrentMonth,
                            dayComponent,
                          ) => {
                            const mDay = moment(day); // ensure it's a Moment
                            const isSelected =
                              isStartOrEnd(mDay) || isInRange(mDay);

                            return React.cloneElement(dayComponent, {
                              style: {
                                ...dayComponent.props.style,
                                backgroundColor: isSelected
                                  ? '#2D9B73'
                                  : undefined,
                                color: isSelected ? '#fff' : undefined,
                                borderRadius: isStartOrEnd(mDay) ? 50 : 0,
                              },
                            });
                          }}
                        />

                        <Box
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                          mt={3}
                        >
                          <Button
                            onClick={handleCancelDates}
                            variant="outlined"
                            style={{
                              borderRadius: 30,
                              paddingInline: 24,
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleApplyDates}
                            disabled={!startDate || !endDate}
                            variant="contained"
                            style={{
                              borderRadius: 30,
                              backgroundColor: '#2D9B73',
                              color: 'white',
                              paddingInline: 24,
                            }}
                            startIcon={<span style={{fontSize: 20}}>✓</span>}
                          >
                            Apply dates
                          </Button>
                        </Box>
                      </Paper>
                    )}
                  </MuiPickersUtilsProvider>
                </div>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

const mapStateToProps = (state: any) => ({
  user: state.user as ISupplierUserProfile,
});

export default connect(mapStateToProps)(CustomerDashboardMapping);
