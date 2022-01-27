import React from 'react';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import {Box, Button, Typography} from '@material-ui/core';
import {
  ICompanyProfile,
  IDepot,
  ISupplierUserInput,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {CompanyForm} from 'components/CompanyForm/CompanyForm';
import {DepotForm} from 'components/DepotForm/DepotForm';
import {UserForm} from 'components/UserForm/UserForm';
import CheckIcon from 'components/CheckIcon/CheckIcon';

const steps = ['Create Company', 'Create Depot', 'Add Admin User'];

export type InviteSupplierFormSubmission = {
  company: ICompanyProfile;
  defaultDepot: IDepot;
  adminUser: ISupplierUserProfile;
};

export function InviteSupplierForm(props: {
  user: ISupplierUserProfile;
  depots: IDepot[];
  isLoading: boolean;
  onSubmit: (submission: InviteSupplierFormSubmission) => any;
}) {
  const [activeStep, setActiveStep] = React.useState(3);
  const [company, setCompany] = React.useState<ICompanyProfile>();
  const [depot, setDepot] = React.useState<IDepot>();
  const [adminUser, setAdminUser] = React.useState<ISupplierUserInput>();

  const handleReset = () => {
    setActiveStep(0);
    setCompany(undefined);
    setDepot(undefined);
    setAdminUser(undefined);
  };

  const handleCompanySubmit = (company: ICompanyProfile) => {
    setCompany(company);
    handleNext();
  };

  const handleDepotSubmit = (depot: IDepot) => {
    setDepot(depot);
    handleNext();
  };

  const handleAdminUserSubmit = (user: ISupplierUserInput) => {
    setAdminUser(user);
    handleNext();
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const getStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <CompanyForm
            user={props.user}
            company={company}
            isLoading={props.isLoading}
            submitButtonTitle={'Next'}
            onSubmit={handleCompanySubmit}
            cancelButtonTitle={'Reset'}
            onCancel={handleReset}
          />
        );
      case 1:
        return (
          <Box mt={2}>
            <DepotForm
              depot={depot}
              isLoading={props.isLoading}
              submitButtonTitle={'Next'}
              onSubmit={handleDepotSubmit}
              cancelButtonTitle={'Back'}
              onCancel={handleBack}
            />
          </Box>
        );
      case 2:
        return (
          <UserForm
            loggedInUser={props.user}
            depots={props.depots}
            user={adminUser}
            isLoading={props.isLoading}
            submitButtonTitle={'Finish'}
            onSubmit={handleAdminUserSubmit}
            cancelButtonTitle={'Back'}
            onCancel={handleBack}
            shouldCapturePassword
            hideDepotFields
          />
        );
      case 3:
        return (
          <SuccessForm isLoading={props.isLoading} onReset={handleReset} />
        );
      default:
        throw Error('Unhandled form step: ' + activeStep);
    }
  };

  return (
    <Box className="invite-supplier-form-container">
      <Stepper
        className="stepper-container"
        activeStep={activeStep}
        variant="outlined"
      >
        {steps.map((label) => {
          return (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          );
        })}
      </Stepper>
      <Box className="step-content-container">
        <Box className="step-content">{getStepContent()}</Box>
      </Box>
    </Box>
  );
}

function SuccessForm(props: {isLoading: boolean; onReset: () => any}) {
  return (
    <Box display="flex" flexDirection="column" alignItems="center" p={3}>
      <CheckIcon />
      <Box mt={2} mb={4}>
        <Typography variant="subtitle1">
          Successfully created supplier
        </Typography>
      </Box>
      <Button
        className={'primary-btn'}
        variant="outlined"
        color="primary"
        disabled={props.isLoading}
        onClick={props.onReset}
      >
        Create Another Supplier
      </Button>
    </Box>
  );
}
