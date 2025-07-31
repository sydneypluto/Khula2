import React from 'react';
import {Box, Typography, Paper, Divider} from '@material-ui/core';
import {
  faUser as faUserThin,
  faIdCard as faIdCardThin,
  faPhone as faPhoneThin,
  faMapMarkerAlt as faMapMarkerAltThin,
} from '@fortawesome/pro-thin-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import './CustomerProfileKycTab.scss';

const relatedPartiesData = [
  {
    name: 'Quintin Cross',
    phone: '080373 5068 082',
    idNumber: '1234 5678 9101',
    address: '123 Prosperity Lane',
    creditScore: 690, // example "good"
  },
  {
    name: 'Leeko Mokone',
    phone: '083 356 4877',
    idNumber: '5678 9101 2345',
    address: '123 Prosperity Lane Innovation Park',
    creditScore: 580, // example "mid"
  },
  {
    name: 'Brendon Roy',
    phone: '082 477 8899',
    idNumber: '9101 2345 6789',
    address: '1224 Prosperity Avenue',
    creditScore: 340, // example "poor"
  },
];

function getCreditScoreLabel(score: number) {
  if (score > 600) return 'Good';
  if (score >= 450) return 'Mid';
  return 'Poor';
}

function getCreditScoreColor(score: number) {
  if (score > 600) return '#259D64'; // green
  if (score >= 450) return '#FFC107'; // mid (amber)
  return '#E53935'; // red
}

function getCreditScoreBarStyles(score: number) {
  let color = '#57DB9D'; // default "good"
  if (score > 600) color = '#57DB9D';
  else if (score >= 450) color = '#FFE270';
  else color = '#FC8669';

  const minScore = 300;
  const maxScore = 800;
  const clamped = Math.min(Math.max(score, minScore), maxScore);
  const range = maxScore - minScore;
  const percent = ((clamped - minScore) / range) * 100;

  return {color, dotPosition: percent};
}

const CustomerProfileKycTab: React.FC = () => {
  return (
    <Box className="customer-profile-kyc-tab">
      {/* Left Card: Company Details */}
      <Paper className="overview-card" elevation={0}>
        <Typography className="overview-heading" gutterBottom>
          Company Details
        </Typography>

        {/* Data Rows */}
        <Box className="detail-row">
          <Typography className="detail-label">Registration name</Typography>
          <Typography className="detail-value">
            ABC Trading (Pty) Ltd
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Trading name</Typography>
          <Typography className="detail-value">Private company</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Vat number</Typography>
          <Typography className="detail-value">1234 5678</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Tax number</Typography>
          <Typography className="detail-value">1234 5678</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Company address</Typography>
          <Typography className="detail-value">
            123 Prosperity Lane Innovation Park Joburg
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Operating address</Typography>
          <Typography className="detail-value">
            456 Growth Avenue, Joburg
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">B-BBEE Status</Typography>
          <Typography className="detail-value">Level 3</Typography>
        </Box>
      </Paper>

      {/* Right Section (Related Parties + Bank Details) */}
      <Box className="right-section">
        {/* Related Parties Card */}
        <Paper className="related-parties-card" elevation={0}>
          <Typography className="related-parties-heading">
            Related Parties
          </Typography>
          <Divider className="heading-divider" />

          <Box className="related-parties-grid">
            {relatedPartiesData.map((party, index) => {
              const {color, dotPosition} = getCreditScoreBarStyles(
                party.creditScore,
              );
              const category = getCreditScoreLabel(party.creditScore);
              const labelColor = getCreditScoreColor(party.creditScore);

              return (
                <Paper key={index} className="party-card" elevation={0}>
                  <Box className="party-card-header">
                    <Box className="icon-wrapper">
                      <FontAwesomeIcon icon={faUserThin} />
                    </Box>
                    <Typography className="party-name">{party.name}</Typography>
                  </Box>

                  {/* ID Number */}
                  <Box className="party-detail-row">
                    <FontAwesomeIcon
                      icon={faIdCardThin}
                      className="detail-icon"
                    />
                    <Typography className="detail-label">ID number:</Typography>
                    <Typography className="detail-value">
                      {party.idNumber}
                    </Typography>
                  </Box>

                  {/* Phone */}
                  <Box className="party-detail-row">
                    <FontAwesomeIcon
                      icon={faPhoneThin}
                      className="detail-icon"
                    />
                    <Typography className="detail-label">Phone:</Typography>
                    <Typography className="detail-value">
                      {party.phone}
                    </Typography>
                  </Box>

                  {/* Address */}
                  <Box className="party-detail-row">
                    <FontAwesomeIcon
                      icon={faMapMarkerAltThin}
                      className="detail-icon"
                    />
                    <Typography className="detail-label">Address:</Typography>
                    <Typography className="detail-value">
                      {party.address}
                    </Typography>
                  </Box>

                  {/* Credit Score */}
                  <Box className="party-detail-row credit-score-row">
                    <Typography className="detail-label">
                      Credit score:
                    </Typography>
                    <Typography
                      className="detail-value credit-score-label"
                      style={{color: labelColor}}
                    >
                      {party.creditScore} {category}
                    </Typography>
                  </Box>

                  {/* Credit score bar */}
                  <Box
                    className="credit-score-bar"
                    style={
                      {
                        '--pos': `${dotPosition}%`,
                        '--color': color,
                      } as React.CSSProperties
                    }
                  >
                    <Box className="score-dot" />
                  </Box>
                </Paper>
              );
            })}
          </Box>
        </Paper>

        {/* Bank Details Card */}
        <Paper className="bank-details-card" elevation={0}>
          <Typography className="bank-details-heading" gutterBottom>
            Bank Details
          </Typography>
          <Box className="detail-row">
            <Typography className="detail-label">Bank Name:</Typography>
            <Typography className="detail-value">Absa</Typography>
          </Box>
          <Box className="detail-row">
            <Typography className="detail-label">Branch Code:</Typography>
            <Typography className="detail-value">1224</Typography>
          </Box>
          <Box className="detail-row">
            <Typography className="detail-label">Account Type:</Typography>
            <Typography className="detail-value">Savings account</Typography>
          </Box>
          <Box className="detail-row">
            <Typography className="detail-label">Account Number:</Typography>
            <Typography className="detail-value">1234 5678</Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default CustomerProfileKycTab;
