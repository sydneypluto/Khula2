import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  Tooltip as MuiTooltip,
  IconButton,
} from '@material-ui/core';
import {
  faUser as faUserThin,
  faIdCard as faIdCardThin,
  faPhone as faPhoneThin,
  faMapMarkerAlt as faMapMarkerAltThin,
} from '@fortawesome/pro-thin-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import './CustomerProfileKycTab.scss';
import {
  ISupplierCompanyProfile,
  ITraderApplication,
} from 'constants/interfaces';
import EditIcon from '@material-ui/icons/Edit';
import {ESidePanelView} from 'constants/index';
import {reduxToggleSidePanel} from 'appredux/actions';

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

type CustomerProfileKycTabProps = {
  traderApplication?: ITraderApplication;
};

const companyAddress = (company?: ISupplierCompanyProfile) => {
  if (!company) return '';
  return [
    company.addressLine1,
    company.addressLine2,
    company.city,
    company.province,
    company.areaCode,
  ]
    .filter((item) => !!item)
    .join(', ');
};

const relatedParties = (traderApplication?: ITraderApplication) => {
  if (!traderApplication?.forms) return [];
  const relatedPartyFields = traderApplication.forms
    .flatMap((form) => form.sections)
    .flatMap((section) => section.fields)
    .filter((field) =>
      field.id?.startsWith('private_company_form_related_parties'),
    );
  const fullNames = relatedPartyFields.filter((field) =>
    field.id?.endsWith('_title'),
  );
  const idNumbers = relatedPartyFields.filter((field) =>
    field.id?.endsWith('_id_number'),
  );
  const phones = relatedPartyFields.filter((field) =>
    field.id?.endsWith('_phone'),
  );
  const addresses = relatedPartyFields.filter((field) =>
    field.id?.endsWith('_address_line_1'),
  );
  type RelatedParty = {
    fullName: string;
    idNumber: string;
    phone: string;
    address: string;
    creditScore: number;
  };
  const relatedParties: RelatedParty[] = [];
  for (let i = 0; i < fullNames.length; i++) {
    relatedParties.push({
      fullName: fullNames[i].title,
      idNumber: idNumbers[i].value,
      phone: phones[i].value,
      address: addresses[i].value,
      creditScore: 700, // todo where to get credit score
    });
  }
  return relatedParties;
};

const CustomerProfileKycTab: React.FC<CustomerProfileKycTabProps> = ({
  traderApplication,
}: CustomerProfileKycTabProps) => {
  const company = traderApplication?.company;
  const handleEditCompany = () => {
    const type = {
      panelType: ESidePanelView.EDIT_FD_COMPANY,
      data: company,
    };
    reduxToggleSidePanel(true, type, false);
  };
  return (
    <Box className="customer-profile-kyc-tab">
      {/* Left Card: Company Details */}
      <Paper className="overview-card" elevation={0}>
        <Box
          display="flex"
          flexDirection="row"
          justifyContent="space-between"
          alignItems="center"
          marginBottom={2}
        >
          <Typography className="overview-heading" gutterBottom>
            Company Details
          </Typography>
          <MuiTooltip title="Edit Company Details">
            <IconButton size="small" onClick={handleEditCompany}>
              <EditIcon fontSize="inherit" />
            </IconButton>
          </MuiTooltip>
        </Box>
        {/* Data Rows */}
        <Box className="detail-row">
          <Typography className="detail-label">Registration name</Typography>
          <Typography className="detail-value">{company?.name}</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Trading name</Typography>
          <Typography className="detail-value">
            {company?.tradingName}
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Vat number</Typography>
          <Typography className="detail-value">{company?.vatNumber}</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Tax number</Typography>
          <Typography className="detail-value">{company?.taxNumber}</Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Company address</Typography>
          <Typography className="detail-value">
            {companyAddress(company)}
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">Operating address</Typography>
          {/* // todo operating address ?*/}
          <Typography className="detail-value">
            {companyAddress(company)}
          </Typography>
        </Box>
        <Box className="detail-row">
          <Typography className="detail-label">B-BBEE Status</Typography>
          {/* todo bbee status*/}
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
            {relatedParties(traderApplication).map((party, index) => {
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
                    <Typography className="party-name">
                      {party.fullName}
                    </Typography>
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
            <Typography className="detail-value">
              {company?.bank?.name}
            </Typography>
          </Box>
          <Box className="detail-row">
            <Typography className="detail-label">Branch Code:</Typography>
            <Typography className="detail-value">
              {company?.bankBranchCode}
            </Typography>
          </Box>
          <Box className="detail-row">
            <Typography className="detail-label">Account Type:</Typography>
            <Typography className="detail-value">
              {company?.bankAccountType?.name}
            </Typography>
          </Box>
          <Box className="detail-row">
            <Typography className="detail-label">Account Number:</Typography>
            <Typography className="detail-value">
              {company?.bankAccountNumber}
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default CustomerProfileKycTab;
