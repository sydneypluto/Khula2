import React, {useState} from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  Tooltip as MuiTooltip,
  IconButton,
  CircularProgress,
} from '@material-ui/core';
import {
  faUser as faUserThin,
  faIdCard as faIdCardThin,
  faPhone as faPhoneThin,
  faMapMarkerAlt as faMapMarkerAltThin,
  faDownload,
} from '@fortawesome/pro-regular-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import EditIcon from '@material-ui/icons/Edit';

import './CustomerProfileKycTab.scss';

import {
  ISupplierCompanyProfile,
  ITraderApplication,
} from 'constants/interfaces';
import {reduxToggleSidePanel} from 'appredux/actions';
import {ESidePanelView} from 'constants/index';
import {apiRunItcTraderApplication} from 'constants/Api';

/* ───────────────── credit-score helpers ───────────────── */
const getCreditScoreLabel = (s: number) =>
  s > 600 ? 'Good' : s >= 450 ? 'Mid' : 'Poor';
const getCreditScoreColor = (s: number) =>
  s > 600 ? '#259D64' : s >= 450 ? '#FFC107' : '#E53935';
const getCreditScoreBarStyles = (s: number) => {
  const clamped = Math.min(Math.max(s, 300), 800);
  const pct = ((clamped - 300) / 500) * 100;
  const color = s > 600 ? '#57DB9D' : s >= 450 ? '#FFE270' : '#FC8669';
  return {color, dotPosition: pct};
};

/* ───────────────── helper to turn forms → related-party list ───────────────── */
type RelatedParty = {
  fullName: string;
  idNumber: string;
  phone: string;
  address: string;
  creditScore: number;
};

const relatedPartiesFromForms = (
  traderApplication?: ITraderApplication,
): RelatedParty[] => {
  if (!traderApplication?.forms) return [];

  const fields = traderApplication.forms
    .flatMap((f) => f.sections)
    .flatMap((s) => s.fields)
    .filter((f) => f.id?.startsWith('private_company_form_related_parties'));

  const pick = (suffix: string) => fields.filter((f) => f.id?.endsWith(suffix));

  const names = pick('_title');
  const ids = pick('_id_number');
  const phones = pick('_phone');
  const addrs = pick('_address_line_1');

  return names.map(
    (n, i): RelatedParty => ({
      fullName: n.title,
      idNumber: ids[i]?.value ?? '',
      phone: phones[i]?.value ?? '',
      address: addrs[i]?.value ?? '',
      creditScore: 700, // placeholder until real score available
    }),
  );
};

/* ───────────────── NEW: company registration-number helper ───────────────── */
const getCompanyRegistrationNumber = (
  traderApplication?: ITraderApplication,
): string => {
  if (!traderApplication?.forms) return '';
  const regField = traderApplication.forms
    .flatMap((f) => f.sections)
    .flatMap((s) => s.fields)
    .find(
      (f) =>
        f.id ===
        'private_company_form_company_verification_company_registration_number',
    );
  return regField?.value ?? '';
};

const companyAddress = (c?: ISupplierCompanyProfile) =>
  c
    ? [c.addressLine1, c.addressLine2, c.city, c.province, c.areaCode]
        .filter(Boolean)
        .join(', ')
    : '';

/* ───────────────────────── component ───────────────────────── */
type Props = {traderApplication?: ITraderApplication};

const CustomerProfileKycTab: React.FC<Props> = ({traderApplication}) => {
  const company = traderApplication?.company;
  const companyRegNumber = getCompanyRegistrationNumber(traderApplication);
  const parties = relatedPartiesFromForms(traderApplication);

  /* one-at-a-time spinner for PDF download */
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleEditCompany = () =>
    reduxToggleSidePanel(
      true,
      {panelType: ESidePanelView.EDIT_FD_COMPANY, data: company},
      false,
    );

  /* NEW: download credit-report PDF */
  const downloadCreditPdf = async (idNumber: string, fullName: string) => {
    try {
      setBusyId(idNumber);

      const [first, ...rest] = fullName.trim().split(' ');
      const surname = rest.join(' ') || first;

      const {finalDocLink} = await apiRunItcTraderApplication({
        idNumber,
        name: first,
        surname,
        externalServiceRequest: true,
      });

      window.open(finalDocLink, '_blank');
    } catch (err) {
      console.error(err);
      alert('Unable to download credit report – please try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Box className="customer-profile-kyc-tab">
      {/* ───────── Left card: company details ───────── */}
      <Paper className="overview-card" elevation={0}>
        <Box display="flex" justifyContent="space-between" mb={2}>
          <Typography className="overview-heading">Company Details</Typography>
          <MuiTooltip title="Edit Company Details">
            <IconButton size="small" onClick={handleEditCompany}>
              <EditIcon fontSize="inherit" />
            </IconButton>
          </MuiTooltip>
        </Box>

        {[
          ['Registration name', company?.name],
          ['Company registration number', companyRegNumber], // ← NEW ROW
          ['Trading name', company?.tradingName],
          ['Vat number', company?.vatNumber],
          ['Tax number', company?.taxNumber],
          ['Company address', companyAddress(company)],
          ['Operating address', companyAddress(company)],
          ['B-BBEE Status', 'Level 1'],
        ].map(([label, val]) => (
          <Box key={label} className="detail-row">
            <Typography className="detail-label">{label}</Typography>
            <Typography className="detail-value">{val}</Typography>
          </Box>
        ))}
      </Paper>

      {/* ───────── Right column ───────── */}
      <Box className="right-section">
        {/* Related parties (directors) */}
        <Paper className="related-parties-card" elevation={0}>
          <Typography className="related-parties-heading">
            Related Parties
          </Typography>
          <Divider className="heading-divider" />

          <Box className="related-parties-grid">
            {parties.map((p, i) => {
              const {color, dotPosition} = getCreditScoreBarStyles(
                p.creditScore,
              );
              const labelColor = getCreditScoreColor(p.creditScore);
              const category = getCreditScoreLabel(p.creditScore);
              const isBusy = busyId === p.idNumber;

              return (
                <Paper key={i} className="party-card" elevation={0}>
                  {/* header with name + download icon */}
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={1}
                  >
                    <Box className="party-card-header">
                      <Box className="icon-wrapper">
                        <FontAwesomeIcon icon={faUserThin} />
                      </Box>
                      <Typography className="party-name">
                        {p.fullName}
                      </Typography>
                    </Box>

                    <MuiTooltip title="Download credit report">
                      <IconButton
                        size="small"
                        onClick={() =>
                          downloadCreditPdf(p.idNumber, p.fullName)
                        }
                        disabled={isBusy}
                      >
                        {isBusy ? (
                          <CircularProgress size={14} />
                        ) : (
                          <FontAwesomeIcon icon={faDownload} />
                        )}
                      </IconButton>
                    </MuiTooltip>
                  </Box>

                  {/* ID number */}
                  <Box className="party-detail-row">
                    <FontAwesomeIcon
                      icon={faIdCardThin}
                      className="detail-icon"
                    />
                    <Typography className="detail-label">ID number:</Typography>
                    <Typography className="detail-value">
                      {p.idNumber}
                    </Typography>
                  </Box>

                  {/* Phone */}
                  <Box className="party-detail-row">
                    <FontAwesomeIcon
                      icon={faPhoneThin}
                      className="detail-icon"
                    />
                    <Typography className="detail-label">Phone:</Typography>
                    <Typography className="detail-value">{p.phone}</Typography>
                  </Box>

                  {/* Address */}
                  <Box className="party-detail-row">
                    <FontAwesomeIcon
                      icon={faMapMarkerAltThin}
                      className="detail-icon"
                    />
                    <Typography className="detail-label">Address:</Typography>
                    <Typography className="detail-value">
                      {p.address}
                    </Typography>
                  </Box>

                  {/* Credit score summary */}
                  <Box className="party-detail-row credit-score-row">
                    <Typography className="detail-label">
                      Credit score:
                    </Typography>
                    <Typography
                      className="detail-value credit-score-label"
                      style={{color: labelColor}}
                    >
                      {p.creditScore} {category}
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

        {/* Bank details */}
        <Paper className="bank-details-card" elevation={0}>
          <Typography className="bank-details-heading" gutterBottom>
            Bank Details
          </Typography>
          {[
            ['Bank Name:', company?.bank?.name],
            ['Branch Code:', company?.bankBranchCode],
            ['Account Type:', company?.bankAccountType?.name],
            ['Account Number:', company?.bankAccountNumber],
          ].map(([label, val]) => (
            <Box key={label} className="detail-row">
              <Typography className="detail-label">{label}</Typography>
              <Typography className="detail-value">{val}</Typography>
            </Box>
          ))}
        </Paper>
      </Box>
    </Box>
  );
};

export default CustomerProfileKycTab;
