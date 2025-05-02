import React, {useEffect, useState, useRef} from 'react';
import {RouteComponentProps, Link} from 'react-router-dom';
import {Box, Typography, Breadcrumbs} from '@material-ui/core';
import {Skeleton} from '@material-ui/lab';
import {connect} from 'react-redux';
import {
  IFdApplicationType,
  ISupplierUserProfile,
  IUser,
} from 'constants/interfaces';
import {
  apiGetDepotStatistics,
  apiGetUser,
  apiGetUserFdApplications,
} from 'constants/Api';
import {GoogleMap, LoadScript, Polygon} from '@react-google-maps/api';

import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faSeedling,
  faChevronRight,
  faCoins,
  faFileInvoice,
  faTruck,
  faHandshake,
  faComments,
  faEnvelope,
  faPhoneAlt,
  faTree,
  faMapMarkerAlt,
  faUser,
  faWheat,
  faMoneyCheck,
  faLayerGroup,
  faFileAlt,
  faCalculator,
} from '@fortawesome/pro-regular-svg-icons';

import './CustomerDashboard.scss';

import absaLogo from '../../../../../assets/images/absa.png';
import patternImage from '../../../../../assets/images/patternImage.png';
import iconGrid from '../../../../../assets/images/icongrid.png';
import khulaLogo from '../../../../../assets/images/khulawhite.png';
import {_NumberWithSpaces, GOOGLE_API_KEY} from 'constants/index';
import {apiGetContracts} from 'screens/Dashboard/Contracts/utils/graph';
import {NavigationService} from 'services/index';
const moment = require('moment');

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

function CustomerDashboard(props: CustomerDashboardProps) {
  const {customerUserId} = props.match.params;
  const mapRef = useRef<google.maps.Map | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [customerData, setCustomerData] = useState<IUser | null>(null);
  const [mapCoords, setMapCoords] = useState<{lat: number; lng: number}>({
    lat: -29.0,
    lng: 25.0,
  });
  const [polygons, setPolygons] = useState<any[]>([]);
  const [numQuotes, setNumQuotes] = useState(0);
  const [numOrders, setNumOrders] = useState(0);
  const [totalOrdersPastYear, setTotalOrdersPastYear] = useState(0);
  const [countContracts, setCountContracts] = useState(0);
  const [application, setApplication] = useState<IFdApplicationType>();

  useEffect(() => {
    setIsLoading(true);
    apiGetUser(customerUserId)
      .then(async (user) => {
        setCustomerData(user);
        if (user?.farmer?.farm?.latLong) {
          const coords = parseLatLong(user.farmer.farm.latLong);
          setMapCoords(coords);
          setPolygons(user.farmer.farm.farmPolygons ?? []);
        }

        await apiGetDepotStatistics(
          undefined,
          undefined,
          undefined,
          user.farmer.id,
        ).then((stats) => {
          setNumQuotes(stats.quotesCount);
          setNumOrders(stats.invoicesCount);
        });
        await apiGetDepotStatistics(
          moment().subtract(1, 'year').toDate(),
          new Date(),
          undefined,
          user.farmer.id,
        ).then((stats) => {
          setTotalOrdersPastYear(stats.invoicesTotal);
        });
        await apiGetContracts(user?.farmer?.id as any).then((contracts) => {
          setCountContracts(contracts?.length);
        });
      })
      .then(async () => {
        // todo new endpoint for user applications by externalUserId
        await apiGetUserFdApplications(customerUserId).then((applications) => {
          setApplication(applications?.[0]);
        });
      })
      .catch((err) => {
        console.error('Error fetching user', err);
      })
      .finally(() => setIsLoading(false));
  }, [customerUserId]);

  const farmName = customerData?.farmer?.farm?.name || 'Farm Name';

  // Render
  return (
    <Box className="customer-dashboard-container">
      {/* Breadcrumb */}
      <Box mb={2} className="breadcrumb-row">
        <Breadcrumbs aria-label="breadcrumb">
          <Link
            to="/customers"
            style={{textDecoration: 'none', color: '#267373'}}
          >
            Farmers
          </Link>
          <Typography color="textPrimary" style={{fontWeight: 700}}>
            {farmName}
          </Typography>
        </Breadcrumbs>
      </Box>

      {/* Main Grid */}
      <Box className="dashboard-grid">
        {/* PROFILE SECTION */}
        <Box className="profile-section card-section">
          {isLoading ? (
            <>
              <Skeleton variant="text" width={150} height={24} />
              <Skeleton
                variant="rect"
                width="100%"
                height={120}
                style={{marginTop: 16}}
              />
            </>
          ) : customerData ? (
            <Box className="profile-container">
              {customerData.image ? (
                <img
                  src={customerData.image}
                  alt="Profile"
                  className="profile-picture"
                />
              ) : (
                <Box className="profile-picture default">
                  <FontAwesomeIcon icon={faUser} />
                </Box>
              )}
              <Typography className="profile-name">
                {customerData.name} {customerData.surname}
              </Typography>
              <Box className="profile-details">
                <Box className="detail-row">
                  <FontAwesomeIcon icon={faEnvelope} className="detail-icon" />
                  {customerData.email}
                </Box>
                <Box className="detail-row">
                  <FontAwesomeIcon icon={faPhoneAlt} className="detail-icon" />
                  {customerData.phone}
                </Box>
                {customerData.farmer && (
                  <>
                    <Box className="detail-row">
                      <FontAwesomeIcon icon={faTree} className="detail-icon" />
                      {customerData.farmer.farm?.sizeHectares} hectares
                    </Box>
                    <Box className="detail-row">
                      <FontAwesomeIcon
                        icon={faMapMarkerAlt}
                        className="detail-icon"
                      />
                      {customerData.farmer.farm?.province}
                    </Box>
                  </>
                )}
              </Box>
              <Box className="chat-button">
                <FontAwesomeIcon icon={faComments} className="chat-icon" />
                <span>Chat with {customerData.name}</span>
              </Box>
            </Box>
          ) : (
            <Typography>No customer data found.</Typography>
          )}
        </Box>

        {/* KHULA WALLET */}
        <Box className="khula-wallet card-section khula-card">
          {isLoading ? (
            <Skeleton variant="rect" width="100%" height={80} />
          ) : (
            <Box className="khula-card-content">
              <img
                src={iconGrid}
                alt="pattern"
                className="khula-pattern-image"
              />
              <img src={khulaLogo} alt="Khula logo" className="khula-logo" />
              <Typography className="khula-wallet-label">
                Khula wallet
              </Typography>
              <Typography className="khula-wallet-balance">
                R48 000.00
              </Typography>
            </Box>
          )}
        </Box>

        {/* ABSA WALLET */}
        <Box className="absa-wallet card-section absa-card">
          {isLoading ? (
            <Skeleton variant="rect" width="100%" height={80} />
          ) : (
            <Box className="absa-card-content">
              <img src={patternImage} alt="pattern" className="pattern-image" />
              <img src={absaLogo} alt="Absa logo" className="absa-logo" />
              <Typography className="absa-wallet-label">
                ABSA TPFM Account
              </Typography>
              <Typography className="absa-wallet-balance">
                R250 000.00
              </Typography>
            </Box>
          )}
        </Box>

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
                  center={{lat: mapCoords?.lat, lng: mapCoords?.lng}}
                  mapTypeId="hybrid"
                  onLoad={(map) => {
                    mapRef.current = map;
                  }}
                >
                  {polygons?.map((polygon: any, index: number) => (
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
                  ))}
                </GoogleMap>
              </LoadScript>
              <Box className="map-overlay-button">
                <button
                  onClick={() => {
                    console.log('Open full map for coords', mapCoords);
                  }}
                >
                  Open Map
                </button>
              </Box>
            </Box>
          )}
        </Box>

        {/* INPUTS CARD */}
        <Box className="inputs-card card-section">
          {isLoading ? (
            <Skeleton variant="rect" width="100%" height={80} />
          ) : (
            <Box className="summary-card">
              <Box className="icon-container">
                <FontAwesomeIcon icon={faSeedling} />
              </Box>
              <Box className="summary-bottom">
                <Typography className="summary-label">
                  Inputs last year
                </Typography>
                <Box className="value-row">
                  <Typography className="summary-value">
                    R {_NumberWithSpaces(totalOrdersPastYear)}
                  </Typography>
                  <FontAwesomeIcon
                    icon={faChevronRight}
                    className="value-chevron"
                  />
                </Box>
              </Box>
            </Box>
          )}
        </Box>

        {/* TRADING CARD */}
        <Box className="trading-card card-section">
          {isLoading ? (
            <Skeleton variant="rect" width="100%" height={80} />
          ) : (
            <Box className="summary-card">
              <Box className="icon-container">
                <FontAwesomeIcon icon={faCoins} />
              </Box>
              <Box className="summary-bottom">
                <Typography className="summary-label">
                  Traded last year
                </Typography>
                <Box className="value-row">
                  <Typography className="summary-value">
                    R1 250 400.00
                  </Typography>
                  <FontAwesomeIcon
                    icon={faChevronRight}
                    className="value-chevron"
                  />
                </Box>
              </Box>
            </Box>
          )}
        </Box>

        {/* QUOTES CARD */}
        <Box
          className="quotes-card card-section"
          onClick={() => {
            NavigationService.navigate(
              `/quotes?userId=${customerData?.id || ''}`,
            );
          }}
        >
          {isLoading ? (
            <Skeleton variant="rect" width="100%" height={80} />
          ) : (
            <Box className="summary-card">
              <Box className="icon-container">
                <FontAwesomeIcon icon={faFileInvoice} />
              </Box>
              <Box className="summary-bottom">
                <Typography className="summary-label">Quotes</Typography>
                <Box className="value-row">
                  <Typography className="summary-value">{numQuotes}</Typography>
                  <FontAwesomeIcon
                    icon={faChevronRight}
                    className="value-chevron"
                  />
                </Box>
              </Box>
            </Box>
          )}
        </Box>

        {/* ORDERS CARD */}
        <Box
          className="orders-card card-section"
          onClick={() => {
            NavigationService.navigate(
              `/orders?userId=${customerData?.id || ''}`,
            );
          }}
        >
          {isLoading ? (
            <Skeleton variant="rect" width="100%" height={80} />
          ) : (
            <Box className="summary-card">
              <Box className="icon-container">
                <FontAwesomeIcon icon={faTruck} />
              </Box>
              <Box className="summary-bottom">
                <Typography className="summary-label">Orders</Typography>
                <Box className="value-row">
                  <Typography className="summary-value">{numOrders}</Typography>
                  <FontAwesomeIcon
                    icon={faChevronRight}
                    className="value-chevron"
                  />
                </Box>
              </Box>
            </Box>
          )}
        </Box>

        {/* CONTRACTS CARD */}
        <Box
          className="contracts-card card-section pointer"
          onClick={() => {
            props.history.push(`/contracts/${customerUserId}`);
          }}
        >
          {isLoading ? (
            <Skeleton variant="rect" width="100%" height={80} />
          ) : (
            <Box className="summary-card">
              <Box className="icon-container">
                <FontAwesomeIcon icon={faHandshake} />
              </Box>
              <Box className="summary-bottom flex-1" style={{flex: 1}}>
                <Typography className="summary-label">Contracts</Typography>
                <Box className="value-row">
                  <Typography className="summary-value">
                    {countContracts}
                  </Typography>
                </Box>
              </Box>
              <FontAwesomeIcon
                icon={faChevronRight}
                className="value-chevron"
              />
            </Box>
          )}
        </Box>

        {/* MENU SECTION */}
        <Box className="menu-section card-section">
          <Box className="menu-list" mt={2}>
            {/* Bookkeeping AI */}
            <Box
              className="menu-item"
              onClick={() => {
                props.history.push(
                  `/customers/dashboard/${customerUserId}/bookkeeping-ai`,
                );
              }}
            >
              <Box className="icon-container ai-gradient">
                <FontAwesomeIcon icon={faCalculator} />
              </Box>
              <Typography className="menu-label">Bookkeeping AI</Typography>
              <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
            </Box>

            {/* Production plan */}
            <Box className="menu-item">
              <Box className="icon-container">
                <FontAwesomeIcon icon={faWheat} />
              </Box>
              <Typography className="menu-label">Production plan</Typography>
              <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
            </Box>

            {/* Funding applications */}
            {application && (
              <Box
                className="menu-item"
                onClick={() => {
                  props.history.push({
                    pathname: `/applications/${application.id}`,
                    state: {origin: 'farmers'},
                  });
                }}
              >
                <Box className="icon-container">
                  <FontAwesomeIcon icon={faMoneyCheck} />
                </Box>
                <Typography className="menu-label">
                  Funding applications
                </Typography>
                <FontAwesomeIcon
                  icon={faChevronRight}
                  className="menu-chevron"
                />
              </Box>
            )}
            {/* Programs */}
            <Box className="menu-item">
              <Box className="icon-container">
                <FontAwesomeIcon icon={faLayerGroup} />
              </Box>
              <Typography className="menu-label">Programs</Typography>
              <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
            </Box>

            {/* Reports */}
            <Box className="menu-item">
              <Box className="icon-container">
                <FontAwesomeIcon icon={faFileAlt} />
              </Box>
              <Typography className="menu-label">Reports</Typography>
              <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

const mapStateToProps = (state: any) => ({
  user: state.user as ISupplierUserProfile,
});

export default connect(mapStateToProps)(CustomerDashboard);
