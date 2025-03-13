import React from 'react';
import {Box, Typography, Paper, Button} from '@material-ui/core';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faFile,
  faInfoCircle,
  faDownload,
  faExternalLink,
  faStore,
} from '@fortawesome/pro-regular-svg-icons';

import './DocumentsTab.scss';

/** Example data for the left column: Signatures Required */
const signatureDocs = [
  {
    name: 'Khula MOU',
    status: 'Incomplete',
  },
  {
    name: 'Contract',
    status: 'Incomplete',
  },
  {
    name: 'Information consent',
    status: 'Incomplete',
  },
];

/** Example data for the right column: each supporting section with a status */
const supportingSections = [
  {
    title: 'Business information',
    status: 'In Progress',
    icon: faStore,
    docs: [
      {name: 'CIPC CoR 14.3', status: 'Added'},
      {name: 'B-BBEE Certificate (optional)', status: 'Not Added'},
      {name: 'SARS Tax Pin', status: 'Not Added'},
    ],
  },
  {
    title: 'Personal Identification',
    status: 'Not Started',
    icon: faFile,
    docs: [
      {name: 'Applicant ID document', status: 'Not Added'},
      {name: 'Directors ID documents', status: 'Not Added'},
    ],
  },
  {
    title: 'Compliance',
    status: 'In Progress',
    icon: faFile,
    docs: [
      {name: 'Tax Clearance Certificate', status: 'In Progress'},
      {name: 'Letter of Good Standing', status: 'Not Added'},
    ],
  },
  {
    title: 'Financial Records',
    status: 'Done',
    icon: faFile,
    docs: [
      {name: 'Past 3 months bank statements', status: 'Added'},
      {name: 'Annual Financial Statements', status: 'In Progress'},
    ],
  },
  {
    title: 'Address Verification',
    status: 'Not Started',
    icon: faFile,
    docs: [{name: 'Proof of address', status: 'Not Added'}],
  },
];

function getSectionBadgeStyle(sectionStatus: string) {
  switch (sectionStatus.toLowerCase()) {
    case 'in progress':
      return {bgColor: '#FFF3E5', textColor: '#EF6820', label: 'In Progress'};
    case 'done':
      return {bgColor: '#E9FAF2', textColor: '#259D64', label: 'Done'};
    default:
      // Not Started
      return {bgColor: '#E7E5E4', textColor: '#79716B', label: 'Not Started'};
  }
}

const DocumentsTab: React.FC = () => {
  return (
    <Box className="documents-tab">
      {/* LEFT COLUMN: Signatures Required */}
      <Paper className="signatures-card" elevation={0}>
        <Typography className="signatures-heading">
          SIGNATURE REQUIRED
        </Typography>

        {signatureDocs.map((doc, idx) => {
          const isComplete = doc.status.toLowerCase() === 'completed';
          const statusBg = isComplete ? '#D4F5E6' : '#FFF3E5';
          const statusColor = isComplete ? '#267373' : '#EF6820';

          return (
            <Box key={idx} className="signature-item">
              <Box className="doc-info">
                <FontAwesomeIcon icon={faFile} className="doc-file-icon" />
                <Typography className="doc-name">{doc.name}</Typography>
                <Box
                  className="doc-status-badge"
                  style={{backgroundColor: statusBg, color: statusColor}}
                >
                  {doc.status}
                </Box>
              </Box>
            </Box>
          );
        })}

        <Box className="signature-alert-card">
          <Box className="alert-header">
            <FontAwesomeIcon icon={faInfoCircle} className="alert-icon" />
            <Typography className="alert-title">
              Applicant Has Unsigned Documents
            </Typography>
          </Box>
          <Typography className="alert-text">
            This application cannot proceed until all these documents are
            signed. Please follow up with the farmer to complete this step.
          </Typography>
        </Box>
      </Paper>

      {/* RIGHT COLUMN: SUPPORTING DOCUMENTS */}
      <Box className="right-section">
        {/* Heading */}
        <Typography className="supporting-heading">
          SUPPORTING DOCUMENTS
        </Typography>

        {/* Download all button */}
        <Button className="download-all-btn">
          <FontAwesomeIcon icon={faDownload} className="download-icon" />
          Download all
        </Button>

        {/* Each supporting card */}
        {supportingSections.map((section, idx) => {
          const {bgColor, textColor, label} = getSectionBadgeStyle(
            section.status,
          );

          return (
            <Paper key={idx} className="supporting-card" elevation={0}>
              {/* Top row: icon + title + status */}
              <Box className="supporting-header">
                <Box className="header-left">
                  <Box className="icon-wrapper">
                    <FontAwesomeIcon
                      icon={section.icon}
                      className="section-icon"
                    />
                  </Box>
                  <Typography className="section-title">
                    {section.title}
                  </Typography>
                </Box>
                <Box
                  className="section-status-badge"
                  style={{backgroundColor: bgColor, color: textColor}}
                >
                  {label}
                </Box>
              </Box>

              {/* Document rows */}
              <Box className="docs-rows">
                {section.docs.map((doc, i) => {
                  // If doc.status === 'Added', icons => #013333, else #A8A29D
                  const iconColor =
                    doc.status.toLowerCase() === 'added'
                      ? '#013333'
                      : '#A8A29D';

                  return (
                    <Box key={i} className="doc-row">
                      <Typography className="doc-row-name">
                        {doc.name}
                      </Typography>
                      <Typography className="doc-row-status">
                        {doc.status}
                      </Typography>
                      <Box className="row-actions">
                        <FontAwesomeIcon
                          icon={faExternalLink}
                          className="action-icon"
                          style={{color: iconColor}}
                        />
                        <FontAwesomeIcon
                          icon={faDownload}
                          className="action-icon"
                          style={{color: iconColor}}
                        />
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            </Paper>
          );
        })}
      </Box>
    </Box>
  );
};

export default DocumentsTab;
