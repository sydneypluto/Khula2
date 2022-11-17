import {
  ISupportingDocument,
  IQuoteSupportingDocumentInput,
} from 'constants/interfaces';
import {Skeleton} from '@material-ui/lab';
import React from 'react';
import {
  Box,
  Button,
  Card,
  Divider,
  IconButton,
  Typography,
} from '@material-ui/core';
import moment from 'moment';
import OpenInNewIcon from '@material-ui/icons/OpenInNew';

export function SupportingDocuments(props: {
  quoteId: number;
  readonly: boolean;
  isLoading: boolean;
  documents: ISupportingDocument[];
  onUpdate: (document: IQuoteSupportingDocumentInput) => any;
  onRemove: (document: ISupportingDocument) => any;
}) {
  if (props.isLoading)
    return <Skeleton variant="rect" height={200} style={{borderRadius: 8}} />;
  if (!props.documents?.length && props.readonly)
    return (
      <Box padding={1}>
        <Typography variant="body2" color="textSecondary">
          No supporting documents
        </Typography>
      </Box>
    );
  const formatDate = (date: string): string => {
    return moment(parseInt(date)).format('YYYY-MM-DD HH:mm');
  };
  return (
    <>
      <Card className="supporting-documents-card" variant="outlined">
        {!!props.documents.length && (
          <Box className="row">
            <Box className="date-container">
              <Typography className="bold" variant="body2">
                Date
              </Typography>
            </Box>
            <Box className="title-container">
              <Typography className="bold" variant="body2">
                Title
              </Typography>
            </Box>
            <Box className="row actions-container" />
          </Box>
        )}
        {props.documents.map((document) => (
          <div key={document.id}>
            <Divider />
            <div className={'row'}>
              <Box className="date-container">
                <Typography variant="body2" color="textSecondary">
                  {formatDate(document.createdDate)}
                </Typography>
              </Box>
              <Box className="title-container">
                <Typography variant="body2" color="textSecondary">
                  {document.title}
                </Typography>
              </Box>
              <Box className="row actions-container">
                <IconButton
                  disabled={false}
                  href={document.url}
                  target="_blank"
                  title="Open Label Document"
                  size="small"
                >
                  <OpenInNewIcon />
                </IconButton>
              </Box>
            </div>
          </div>
        ))}
        {!props.readonly && (
          <>
            <Divider />
            <Box padding={1} display={'flex'} justifyContent={'center'}>
              <Button variant={'text'} size={'small'} color={'primary'}>
                Add Supporting Document
              </Button>
            </Box>
          </>
        )}
      </Card>
    </>
  );
}
