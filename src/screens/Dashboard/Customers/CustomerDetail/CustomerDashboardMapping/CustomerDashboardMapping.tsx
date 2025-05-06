import React, {useEffect, useState, useRef} from 'react';
import {RouteComponentProps, Link} from 'react-router-dom';
import {Box, Typography, Breadcrumbs, Paper, Button} from '@material-ui/core';
import {Skeleton} from '@material-ui/lab';
import {connect} from 'react-redux';

import {
  ILayerResponse,
  IPolygonData,
  ISupplierUserProfile,
  IUser,
} from 'constants/interfaces';
import {apiFieldLayers, apiGetUser} from 'constants/Api';
import {
  GoogleMap,
  LoadScript,
  Polygon,
  DrawingManager,
  OverlayView,
} from '@react-google-maps/api';

import './CustomerDashboardMapping.scss';
import {GOOGLE_API_KEY} from 'constants/index';

import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faHandHoldingSeedling,
  faDroplet,
  faLayerGroup,
  faCalendar,
} from '@fortawesome/pro-light-svg-icons';

// eslint-disable-next-line max-len
import LayerSelector from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/LayerSelector';
import OverlayImage from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/OverlayImage';
import {MuiPickersUtilsProvider, Calendar} from '@material-ui/pickers';
import {isAfter, startOfDay} from 'date-fns';
import MomentUtils from '@date-io/moment';
import moment, {Moment} from 'moment';

import {FieldView} from './components/FieldView';
// eslint-disable-next-line max-len
import {AddNewFieldForm} from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/AddNewFieldForm';
// eslint-disable-next-line max-len
import AddDataButtons from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/AddDataButtons';

type DrawingModeType = 'POLYGON' | null;

interface MatchParams {
  customerUserId: string;
}

interface CustomerDashboardProps extends RouteComponentProps<MatchParams> {
  user: ISupplierUserProfile;
}
export enum EFarmLayer {
  NDVI = 'NDVI',
  MOISTURE = 'MOISTURE',
  CHLOROPHYLL = 'CHLOROPHYLL',
}
// Parse lat/long from "lat,lng" string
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

// Approximate polygon centroid by averaging lat/lng
function getPolygonCentroid(coords: {lat: number; lng: number}[]) {
  if (!coords.length) return {lat: 0, lng: 0};
  let latSum = 0;
  let lngSum = 0;
  coords.forEach((pt) => {
    latSum += pt.lat;
    lngSum += pt.lng;
  });
  return {
    lat: latSum / coords.length,
    lng: lngSum / coords.length,
  };
}

// Our layer options
const layerOptions = [
  {
    key: 'chlorophyll',
    icon: (
      <FontAwesomeIcon
        icon={faHandHoldingSeedling}
        style={{color: '#259D64', height: 24, width: 24}}
      />
    ),
    label: 'Chlorophyll',
    valueItem: EFarmLayer.CHLOROPHYLL,
  },
  {
    key: 'ndvi',
    icon: (
      <FontAwesomeIcon
        icon={faHandHoldingSeedling}
        style={{color: '#259D64', height: 24, width: 24}}
      />
    ),
    label: 'NDVI',
    valueItem: EFarmLayer.NDVI,
  },

  {
    key: 'moisture1',
    icon: (
      <FontAwesomeIcon
        icon={faDroplet}
        style={{color: '#259D64', height: 24, width: 24}}
      />
    ),
    label: 'Moisture',
    valueItem: EFarmLayer.MOISTURE,
  },
  // {
  //   key: 'weather1',
  //   icon: (
  //     <FontAwesomeIcon
  //       icon={faHandHoldingSeedling}
  //       style={{color: '#259D64', height: 24, width: 24}}
  //     />
  //   ),
  //   label: 'Weather',
  //   valueItem: EFarmLayer.WEATHER,
  // },
];
function CustomerDashboardMapping(props: CustomerDashboardProps) {
  const {customerUserId} = props.match.params;
  const mapRef = useRef<google.maps.Map | null>(null);

  // Basic state
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [customerData, setCustomerData] = useState<IUser | null>(null);

  // Map polygons
  const [mapCoords, setMapCoords] = useState<{lat: number; lng: number}>({
    lat: -29.0,
    lng: 25.0,
  });
  const [polygons, setPolygons] = useState<IPolygonData[]>([]);

  // This is the new piece of state for the “clicked polygon”
  const [clickedPolygon, setClickedPolygon] = useState<IPolygonData | null>(
    null,
  );

  // NDVI data
  const [showLayers, setShowLayers] = useState<boolean>(false);

  // Layer data
  const [layerData, setLayerData] = useState<Array<ILayerResponse[]>>([]);
  // Date picking
  const [startDate, setStartDate] = useState<Moment | null>(null);
  const [endDate, setEndDate] = useState<Moment | null>(null);
  const [datesOpen, setDatesOpen] = useState<boolean>(false);

  // Add field flow
  const [drawingMode, setDrawingMode] = useState<DrawingModeType>(null);
  const [draftPolygon, setDraftPolygon] = useState<google.maps.Polygon | null>(
    null,
  );
  const [polygonIsComplete, setPolygonIsComplete] = useState<boolean>(false);
  const [addNewFieldFormOpen, setAddNewFieldFormOpen] =
    useState<boolean>(false);
  const [drawnPolygons, setDrawnPolygons] = useState<any>([]);

  // Right after your other hooks at the top:
  const drawingManagerRef = useRef<google.maps.drawing.DrawingManager | null>(
    null,
  );
  const [isPartialDrawing, setIsPartialDrawing] = useState<boolean>(false);

  // Layer logic
  const [selectedLayer, setSelectedLayer] = useState(layerOptions[0]);
  const [showLayerSelector, setShowLayerSelector] = useState<boolean>(false);

  const [layersLoading, setLayersLoading] = useState<boolean>(false);

  const [selectedPolygonId, setSelectedPolygonId] = useState<
    string | number | null
  >(null);

  useEffect(() => {
    if (drawingMode === 'POLYGON') {
      setIsPartialDrawing(true);
      setPolygonIsComplete(false);
      setDraftPolygon(null);
    }
  }, [drawingMode]);
  const apiTocallUserData = () => {
    apiGetUser(customerUserId)
      .then((fetchedUser) => {
        console.log('Fetched user:', fetchedUser);
        setCustomerData(fetchedUser);
        if (fetchedUser?.farmer?.farm?.latLong) {
          const coords = parseLatLong(fetchedUser.farmer.farm.latLong);
          setMapCoords(coords);
          setPolygons(fetchedUser.farmer.farm.fields ?? []);
        }
      })
      .catch((err) => console.error('Error fetching user', err))
      .finally(() => setIsLoading(false));
  };
  // ===== Fetch user data
  useEffect(() => {
    setIsLoading(true);
    apiTocallUserData();
  }, [customerUserId]);

  const handleRemoveLayer = () => {
    // Turn off NDVI/overlay, so we revert to normal polygons
    setShowLayers(false);
  };

  // ====== onPolygonComplete: user finishes drawing a new polygon
  const onPolygonComplete = (polygon: google.maps.Polygon) => {
    setDraftPolygon(polygon);
    setPolygonIsComplete(true);
    setIsPartialDrawing(false); // <--- add this
  };

  // ====== handlePolygonClick: called when an existing polygon on the map is clicked
  const handlePolygonClick = (polygonData: IPolygonData) => {
    setClickedPolygon(polygonData);
    setSelectedPolygonId(polygonData?.id ?? null); // highlight on the map
  };

  // ===== Save polygon
  const handleSavePolygon = () => {
    if (!draftPolygon) return;
    const polygonPath = draftPolygon.getPath();
    const areaInSqMeters =
      google.maps.geometry.spherical.computeArea(polygonPath);
    const areaInHectares = areaInSqMeters / 10000;
    const coords = polygonPath
      .getArray()
      .map((latLng) => ({lat: latLng.lat(), lng: latLng.lng()}));

    setDrawnPolygons({size: areaInHectares, coordinates: coords});
    setAddNewFieldFormOpen(true);
    setPolygonIsComplete(false);
  };

  // ===== Cancel polygon
  const handleCancelPolygon = () => {
    // If polygon is incomplete
    if (isPartialDrawing && !polygonIsComplete) {
      // Cancel partial shape
      if (drawingManagerRef.current) {
        drawingManagerRef.current.setDrawingMode(null);
      }
      setIsPartialDrawing(false);
      setPolygonIsComplete(false);
      setDraftPolygon(null);
      setDrawingMode(null); // go back to idle (2-button) mode
    } else {
      // If the polygon was fully completed
      if (draftPolygon) {
        draftPolygon.setMap(null);
      }
      setDraftPolygon(null);
      setPolygonIsComplete(false);
      setIsPartialDrawing(false);
      setDrawingMode(null);
    }
  };

  // ===== Delete polygon
  const handleDeletePolygon = () => {
    // If still half-drawn, forcibly remove it from the map, but stay in 5-button mode
    if (isPartialDrawing && !polygonIsComplete) {
      if (drawingManagerRef.current) {
        // Cancel partial polygon by toggling off & on
        drawingManagerRef.current.setDrawingMode(null);
        drawingManagerRef.current.setDrawingMode(
          google.maps.drawing.OverlayType.POLYGON,
        );
      }
      // We remain in drawing mode => do not setDrawingMode(null)
    } else {
      // If the polygon was fully completed
      if (draftPolygon) {
        draftPolygon.setMap(null);
      }
      setDraftPolygon(null);
      setPolygonIsComplete(false);
      // We do NOT exit drawing mode => user stays in 5-button layout
    }
  };

  // ===== Undo / Redo placeholders
  const handleUndo = () => {
    console.log('Undo last vertex...');
  };
  const handleRedo = () => {
    console.log('Redo last vertex...');
  };

  // ===== Layer logic
  const handleLayerSelect = (key: string) => {
    console.log('key', key);

    const found =
      layerOptions.find((option) => option.key === key) ?? layerOptions[0];
    setSelectedLayer(found);
    layerData.length == 0 && getMapLayers();
  };

  const getMapLayers = async () => {
    if (polygons.length < 1) return;
    try {
      setLayersLoading(true);
      const responseArr = await Promise.all([
        apiFieldLayers(
          new Date(startDate?.toDate() || moment().toDate())
            .toISOString()
            .split('T')[0],
          new Date(endDate?.toDate() || moment().toDate())
            .toISOString()
            .split('T')[0],
          polygons.map((item) => ({coordinates: item.coordinates})),
        ),
      ]);

      setLayerData(responseArr[0]);
      // setNdviData(responseArr[0]);
      setShowLayers(true);
    } catch (e) {
      console.error('Error fetching map layers', e);
    } finally {
      setLayersLoading(false);
    }
  };

  // ===== Date logic
  const handleDateChange = (date: Moment | null) => {
    if (!date) return;
    if (!startDate || endDate) {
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
  const getlayerUrl = (
    polygonLayerData: ILayerResponse[],
    layerType: EFarmLayer,
  ): string => {
    const layerItem = polygonLayerData?.find(
      (item) => item.layer === layerType,
    );
    return layerItem?.url ?? '';
  };
  // ===== Render
  const farmName = customerData?.farmer?.farm?.name || 'Farm Name';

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

      <Box className="dashboard-grid">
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
                  mapContainerStyle={{width: '100vw', height: '100vh'}}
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
                    zoomControl: false,
                    mapTypeId: 'satellite',
                    scaleControl: false,
                    rotateControl: false,
                    panControl: false,
                    disableDefaultUI: true,
                  }}
                >
                  <DrawingManager
                    onLoad={(dm) => {
                      drawingManagerRef.current = dm;
                    }}
                    drawingMode={
                      drawingMode === 'POLYGON'
                        ? google.maps.drawing.OverlayType.POLYGON
                        : null
                    }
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

                  {/* Render existing polygons + labels */}
                  {polygons.map((polygon: IPolygonData, index: number) => {
                    const centroid = getPolygonCentroid(polygon.coordinates);

                    // Check if it’s the selected one
                    const isSelected = polygon.id === selectedPolygonId;

                    return (
                      <React.Fragment key={polygon.id || index}>
                        {!showLayers ? (
                          <Polygon
                            paths={polygon.coordinates}
                            options={{
                              fillColor: isSelected ? '#2D9B73' : '#d3d3d3', // green if selected, gray if not
                              fillOpacity: isSelected ? 0.6 : 0.4,
                              strokeColor: isSelected ? '#013333' : 'gray',
                              strokeOpacity: isSelected ? 1.0 : 0.8,
                              strokeWeight: isSelected ? 3 : 2,
                              clickable: true,
                              editable: true,
                            }}
                            onClick={() => handlePolygonClick(polygon)}
                          />
                        ) : (
                          layerData.length > 0 && (
                            <OverlayImage
                              key={`${selectedLayer.valueItem}-${polygon.id}`} // ← force re-mount when layer changes
                              polygonPaths={polygon.coordinates}
                              url={getlayerUrl(
                                layerData[index],
                                selectedLayer.valueItem,
                              )}
                            />
                          )
                        )}

                        {/* Always show label */}
                        <OverlayView
                          position={centroid}
                          mapPaneName={OverlayView.FLOAT_PANE}
                          getPixelPositionOffset={(width, height) => ({
                            x: -(width / 2),
                            y: -(height / 2),
                          })}
                        >
                          <div className="polygon-label">
                            <div>{polygon?.info?.fieldName || 'Unnamed'}</div>
                            <div>{polygon?.info?.produce?.name || 'Crop?'}</div>
                            <div>
                              {polygon?.info?.hectares
                                ? `${polygon?.info?.hectares.toFixed(2)} ha`
                                : '-- ha'}
                            </div>
                          </div>
                        </OverlayView>
                      </React.Fragment>
                    );
                  })}
                </GoogleMap>
              </LoadScript>

              {/* FieldView on top-left, pass openPolygon={clickedPolygon} */}
              <Box
                className="map-search-box"
                style={{position: 'absolute', top: 20, left: 20, zIndex: 10}}
              >
                <FieldView
                  fields={polygons}
                  farmName={farmName}
                  openPolygon={clickedPolygon}
                  selectedFieldId={selectedPolygonId}
                  onSelectField={(field) => {
                    setSelectedPolygonId(field.id ?? null);
                    setClickedPolygon(field);
                  }}
                />
              </Box>

              {/* AddDataButtons in bottom-middle */}
              <AddDataButtons
                drawingMode={drawingMode}
                setDrawingMode={setDrawingMode}
                polygonIsComplete={polygonIsComplete}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onDelete={handleDeletePolygon}
                onReset={handleCancelPolygon}
                onSave={handleSavePolygon}
              />

              <Box className="bottom-right-box" />

              {/* 1) Date range container */}
              <Box className="top-right-dates-container">
                <Paper className="dates-paper">
                  <Button onClick={() => setDatesOpen(!datesOpen)}>
                    <FontAwesomeIcon
                      icon={faCalendar}
                      style={{marginRight: 8}}
                    />
                    <Typography>
                      {startDate
                        ? `${startDate.format('D/MMM/YYYY')} - ${
                            endDate?.format('D/MMM/YYYY') ?? 'Select end date'
                          }`
                        : 'Select date range'}
                    </Typography>
                  </Button>
                </Paper>

                {datesOpen && (
                  <div className="dates-popup">
                    <MuiPickersUtilsProvider utils={MomentUtils}>
                      <Paper elevation={4} className="dates-popup-paper">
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
                            const mDay = moment(day);
                            const isSelected =
                              (startDate && mDay.isSame(startDate, 'day')) ||
                              (endDate && mDay.isSame(endDate, 'day')) ||
                              (startDate &&
                                endDate &&
                                isAfter(
                                  mDay.toDate(),
                                  startOfDay(startDate.toDate()),
                                ) &&
                                isAfter(
                                  startOfDay(endDate.toDate()),
                                  mDay.toDate(),
                                ));

                            return React.cloneElement(dayComponent, {
                              style: {
                                ...dayComponent.props.style,
                                backgroundColor: isSelected
                                  ? '#2D9B73'
                                  : undefined,
                                color: isSelected ? '#fff' : undefined,
                                borderRadius:
                                  (startDate &&
                                    mDay.isSame(startDate, 'day')) ||
                                  (endDate && mDay.isSame(endDate, 'day'))
                                    ? 50
                                    : 0,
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
                            style={{borderRadius: 30, paddingInline: 24}}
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
                          >
                            Apply dates
                          </Button>
                        </Box>
                      </Paper>
                    </MuiPickersUtilsProvider>
                  </div>
                )}
              </Box>

              {/* 2) AddNewFieldForm container */}
              <Box className="top-right-fieldform-container">
                {addNewFieldFormOpen && customerData && (
                  <AddNewFieldForm
                    onClose={() => setAddNewFieldFormOpen(false)}
                    drawnPolygon={drawnPolygons}
                    farmId={customerData?.farmer?.farm?.id ?? 0}
                    onRemoveDraftPolygon={() => {
                      // remove from map once the polygon is truly saved:
                      draftPolygon?.setMap(null);
                      setDraftPolygon(null);
                      apiTocallUserData();
                    }}
                  />
                )}
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      {/* FAB for layers */}
      <div
        className="layer-fab-button"
        onClick={() => setShowLayerSelector(!showLayerSelector)}
      >
        <FontAwesomeIcon icon={faLayerGroup} style={{fontSize: 20}} />
      </div>

      {showLayerSelector && (
        <div className="layer-selector-wrapper">
          <LayerSelector
            selectedLayer={selectedLayer}
            onSelect={(key: string) => handleLayerSelect(key)}
            onClose={() => setShowLayerSelector(false)}
            layerOptions={layerOptions}
            onRemoveLayer={handleRemoveLayer}
            layersLoading={layersLoading}
          />
        </div>
      )}
    </Box>
  );
}

const mapStateToProps = (state: any) => ({
  user: state.user as ISupplierUserProfile,
});

export default connect(mapStateToProps)(CustomerDashboardMapping);
