import React, {useMemo, useState} from 'react';
import {Box, Typography, Paper} from '@material-ui/core';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faFile,
  faInfoCircle,
  faDownload,
  faStore,
  faUpload,
} from '@fortawesome/pro-regular-svg-icons';

import './DocumentsTab.scss';
import {IFdApplicationType} from 'constants/interfaces';
import {EDocType} from 'constants/index';
import {IconDefinition} from '@fortawesome/fontawesome-svg-core';
import {
  apiCreateFdApplicationDoc,
  apiDeleteFdApplicationDoc,
  apiUploadFile,
} from 'constants/Api';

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

type DocSection = {
  title: string;
  status: 'Not Started' | 'In Progress' | 'Done';
  icon: IconDefinition;
  docs: Doc[];
};

type Doc = {
  type: EDocType;
  name: string;
  status: 'Not Added' | 'Added';
  id?: number;
  url?: string;
};

/** Example data for the right column: each supporting section with a status */
const supportingSections: DocSection[] = [
  {
    title: 'Business information',
    status: 'In Progress',
    icon: faStore,
    docs: [
      {type: EDocType.CIPC, name: 'CIPC CoR 14.3', status: 'Added'},
      {
        type: EDocType.BBBEE_CERTIFICATE,
        name: 'B-BBEE Certificate (optional)',
        status: 'Not Added',
      },
      {type: EDocType.OTHER, name: 'Other Documents', status: 'Not Added'},
    ],
  },
  {
    title: 'Property and agreements',
    status: 'In Progress',
    icon: faStore,
    docs: [
      {type: EDocType.TITLE_DEED, name: 'Title Deed', status: 'Added'},
      {
        type: EDocType.WATER_RIGHT,
        name: 'Water Rights',
        status: 'Not Added',
      },
      {
        type: EDocType.LEASE_AGREEMENT,
        name: 'Lease Agreement',
        status: 'Not Added',
      },
    ],
  },
  {
    title: 'Personal Identification',
    status: 'Not Started',
    icon: faFile,
    docs: [
      {
        type: EDocType.APPLICANTS_ID,
        name: 'Applicant ID document',
        status: 'Not Added',
      },
      {
        type: EDocType.DIRECTORS_ID,
        name: 'Directors ID documents',
        status: 'Not Added',
      },
      {
        type: EDocType.MARRIAGE_CERTIFICATE,
        name: 'Marriage Certificate (if applicable)',
        status: 'Not Added',
      },
    ],
  },
  {
    title: 'Compliance',
    status: 'In Progress',
    icon: faFile,
    docs: [
      {type: EDocType.SARS_TAX_PIN, name: 'SARS Tax Pin', status: 'Not Added'},

      {
        type: EDocType.VAT_CERTIFICATE,
        name: 'VAT Certificate',
        status: 'Added',
      },
    ],
  },
  {
    title: 'Financial Records',
    status: 'Done',
    icon: faFile,
    docs: [
      {
        type: EDocType.AFS1,
        name: 'AFS 1 Annual Financial Statements',
        status: 'Not Added',
      },
      {
        type: EDocType.AFS2,
        name: 'AFS 2 Annual Financial Statements',
        status: 'Not Added',
      },
      {
        type: EDocType.AFS3,
        name: 'AFS 3 Annual Financial Statements',
        status: 'Not Added',
      },
      {
        type: EDocType.PROOF_OF_BANKING,
        name: 'Proof of Banking Details',
        status: 'Not Added',
      },
      {
        type: EDocType.BANK_STATEMENT,
        name: 'Past 12 months bank statements',
        status: 'Added',
      },
    ],
  },
  {
    title: 'Address Verification',
    status: 'Not Started',
    icon: faFile,
    docs: [
      {
        type: EDocType.PROOF_OF_ADDRESS,
        name: 'Proof of address',
        status: 'Not Added',
      },
    ],
  },
];

function getSectionData(application?: IFdApplicationType) {
  if (!application) return [];
  return supportingSections.map((section) => {
    section.docs = section.docs.map((doc) => {
      const applicationDoc = application.applicationDocuments?.find(
        (appDoc) => appDoc.documentType === doc.type,
      );
      return {
        ...doc,
        id: applicationDoc?.id ? parseInt(applicationDoc.id) : undefined,
        status: applicationDoc ? 'Added' : 'Not Added',
        url: applicationDoc?.filePath,
      };
    });

    const allDocsCompleted = section.docs.every(
      (doc) => doc.status === 'Added',
    );
    const anyDocCompleted = section.docs.some((doc) => doc.status === 'Added');

    section.status = allDocsCompleted
      ? 'Done'
      : anyDocCompleted
      ? 'In Progress'
      : 'Not Started';
    return section;
  });
}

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

interface DocumentsTabProps {
  application?: IFdApplicationType;
}

const DocumentsTab: React.FC<DocumentsTabProps> = ({
  application,
}: DocumentsTabProps) => {
  const sectionData = useMemo(() => getSectionData(application), [application]);
  const [uploadingDocId, setUploadingDocId] = useState<string | number | null>(
    null,
  );

  // Handles upload logic: delete old doc if exists, upload file, create new doc
  const handleUploadDoc = async (doc: Doc) => {
    if (!application?.id) return;
    // Create a hidden file input and trigger click
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '*/*';
    input.onchange = async (event: any) => {
      const file = event.target.files?.[0];
      if (!file) return;
      setUploadingDocId(doc.type);

      try {
        // If doc exists, delete it first
        if (doc.id) await apiDeleteFdApplicationDoc(Number(doc.id));
        // Upload file and get url
        const fileExtension = file.name.split('.').pop()?.substring(0, 4);
        const fileKey = `fd-application-docs/${application.id}_${
          doc.type
        }_${Date.now()}.${fileExtension}`;
        const filePath = await apiUploadFile(file, fileKey);

        // Create new doc
        await apiCreateFdApplicationDoc({
          documentType: doc.type,
          filePath,
          applicationId: Number(application.id),
        });
        // Optionally, trigger a refresh or callback here
        window.location.reload(); // crude, but ensures UI updates
      } catch (e) {
        alert('Failed to upload document. Please try again.');
      } finally {
        setUploadingDocId(null);
      }
    };
    input.click();
  };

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

        {/* Each supporting card */}
        {sectionData.map((section, index) => {
          const {bgColor, textColor, label} = getSectionBadgeStyle(
            section.status,
          );

          return (
            <Paper key={index} className="supporting-card" elevation={0}>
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
                        {/* Upload icon */}
                        <FontAwesomeIcon
                          icon={faUpload}
                          className="action-icon"
                          style={{
                            color: iconColor,
                            opacity: uploadingDocId === doc.type ? 0.5 : 1,
                            cursor:
                              uploadingDocId === doc.type
                                ? 'not-allowed'
                                : 'pointer',
                          }}
                          onClick={() =>
                            uploadingDocId !== doc.type && handleUploadDoc(doc)
                          }
                          title={
                            uploadingDocId === doc.type
                              ? 'Uploading...'
                              : 'Upload/Replace Document'
                          }
                        />
                        {/* Download icon */}
                        <FontAwesomeIcon
                          icon={faDownload}
                          className="action-icon"
                          style={{color: iconColor}}
                          onClick={() => {
                            if (!doc.url) return;
                            const newWindow = window.open(doc.url, '_blank');
                            if (newWindow) newWindow.opener = null;
                          }}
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
