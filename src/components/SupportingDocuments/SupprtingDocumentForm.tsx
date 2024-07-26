import {
  ISupportingDocument,
  ISupportingDocumentInput,
} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
import {
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@material-ui/core';
import React, {useState} from 'react';
import IconButton from '@material-ui/core/IconButton';
import OpenInNewIcon from '@material-ui/icons/OpenInNew';
import {apiUploadFile} from 'constants/Api';

export function SupportingDocumentForm(props: {
  document?: Partial<ISupportingDocument>;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (document: ISupportingDocumentInput) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  smallWidth?: boolean;
  readonly?: boolean;
  titleOptions?: string[];
}) {
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);

  type Submission = ISupportingDocumentInput;

  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control} = useForm<Submission>({
    defaultValues: {
      ...props?.document,
    },
  });

  const onSubmit = (submission: Submission) => {
    props.onSubmit({
      id: submission.id,
      title: submission.title,
      url: submission.url,
    });
  };

  const uploadDocument = (event: any) => {
    if (props.readonly) return;
    const document = event?.target?.files?.[0];
    if (!document) return;

    const fileExtension = document.name.split('.').pop()?.substr(0, 4);
    const fileKey = `/${new Date().getTime()}.${fileExtension}`;

    setIsUploadingDocument(true);
    return apiUploadFile(document, fileKey)
      .catch((error) => {
        alert('Error uploading document. Please try again later');
        console.error(error);
        throw error;
      })
      .finally(() => setIsUploadingDocument(false));
  };

  return (
    <div className="generic-form-container">
      <div className="form-container" style={{backgroundColor: 'white'}}>
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item sm={12}>
              <Controller
                name="title"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) =>
                  !props.titleOptions?.length ? (
                    <TextField
                      autoFocus
                      className="input"
                      label="Document Title"
                      variant="outlined"
                      fullWidth
                      value={value}
                      onChange={onChange}
                      error={!!error}
                      helperText={error?.message || null}
                      disabled={props.readonly || props.isLoading}
                    />
                  ) : (
                    <FormControl
                      className="input"
                      fullWidth
                      error={!!error}
                      disabled={props.readonly || props.isLoading}
                      size="small"
                    >
                      <InputLabel id="document-title-select-label">
                        Document Title
                      </InputLabel>
                      <Select
                        labelId="document-title-select-label"
                        id="document-title-select"
                        value={value}
                        onChange={onChange}
                        fullWidth
                        variant="outlined"
                      >
                        {props.titleOptions.map((title) => (
                          <MenuItem key={title} value={title}>
                            {title}
                          </MenuItem>
                        ))}
                      </Select>
                      <FormHelperText>{error?.message || null}</FormHelperText>
                    </FormControl>
                  )
                }
                rules={{
                  required: 'Document title required',
                }}
              />
            </Grid>
            <Grid item sm={12}>
              <Controller
                name="url"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Document"
                    variant="outlined"
                    fullWidth
                    value={value}
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={true}
                    InputProps={{
                      endAdornment: (
                        <>
                          {value && (
                            <InputAdornment position="end">
                              <IconButton
                                disabled={isUploadingDocument}
                                href={value}
                                target="_blank"
                                title="Open Label Document"
                                size="small"
                              >
                                <OpenInNewIcon />
                              </IconButton>
                            </InputAdornment>
                          )}
                          <InputAdornment position="end">
                            <Button
                              disabled={props.readonly || isUploadingDocument}
                              variant={'text'}
                              size="small"
                              component="label" // important for input upload to work
                            >
                              <input
                                type="file"
                                accept="**"
                                hidden
                                onChange={(event) =>
                                  uploadDocument(event)?.then(onChange)
                                }
                              />
                              {isUploadingDocument ? (
                                <CircularProgress
                                  color={'primary'}
                                  size={20}
                                  thickness={6}
                                  className={'avatar'}
                                />
                              ) : (
                                'Upload'
                              )}
                            </Button>
                          </InputAdornment>
                        </>
                      ),
                    }}
                  />
                )}
                rules={{
                  required: 'Document required',
                }}
              />
            </Grid>
          </Grid>
          {!props.readonly && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                {props.cancelButtonTitle && (
                  <Button
                    className={'secondary-btn'}
                    variant="contained"
                    fullWidth
                    disableElevation
                    disabled={props.isLoading}
                    onClick={props.onCancel}
                  >
                    {props.cancelButtonTitle}
                  </Button>
                )}
              </Grid>
              <Grid item xs={12}>
                <Button
                  className={'primary-btn'}
                  type="submit"
                  variant="contained"
                  fullWidth
                  disableElevation
                  color="primary"
                  disabled={props.isLoading}
                >
                  {props.isLoading ? (
                    <CircularProgress
                      color={'primary'}
                      size={24}
                      thickness={6}
                    />
                  ) : (
                    props.submitButtonTitle
                  )}
                </Button>
              </Grid>
            </Grid>
          )}
        </form>
      </div>
    </div>
  );
}
