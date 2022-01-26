import React from 'react';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import {Box, Typography} from '@material-ui/core';
import {
  ICompanyProfile,
  IDepot,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {CompanyForm} from 'components/CompanyForm/CompanyForm';
import {DepotForm} from 'screens/Dashboard/utils/SidePanel/Panels/Depots/AddOrUpdateDepot';

const steps = ['Create Company', 'Create Depot', 'Add Admin User'];

export type InviteSupplierFormSubmission = {
  company: ICompanyProfile;
  defaultDepot: IDepot;
  adminUser: ISupplierUserProfile;
};

export function InviteSupplierForm(props: {
  user: ISupplierUserProfile;
  isLoading: boolean;
  onSubmit: (submission: InviteSupplierFormSubmission) => any;
}) {
  const [activeStep, setActiveStep] = React.useState(0);
  const [company, setCompany] = React.useState<ICompanyProfile>();
  const [depot, setDepot] = React.useState<IDepot>();

  const handleReset = () => {
    setActiveStep(0);
    setCompany(undefined);
    setDepot(undefined);
    // setAdminUser(undefined);
  };

  const handleCompanySubmit = (company: ICompanyProfile) => {
    setCompany(company);
    handleNext();
  };

  const handleDepotSubmit = (depot: IDepot) => {
    setDepot(depot);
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
          <DepotForm
            depot={depot}
            isLoading={props.isLoading}
            submitButtonTitle={'Next'}
            onSubmit={handleDepotSubmit}
            cancelButtonTitle={'Back'}
            onCancel={handleBack}
          />
        );
      default:
        return <Typography>{steps[activeStep]}</Typography>;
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
        {/* <Box className="btn-row">*/}
        {/*  {activeStep === steps.length ? (*/}
        {/*    <Button variant="outlined" onClick={handleReset}>*/}
        {/*      Reset*/}
        {/*    </Button>*/}
        {/*  ) : (*/}
        {/*    <>*/}
        {/*      <Button*/}
        {/*        disabled={activeStep === 0}*/}
        {/*        onClick={handleBack}*/}
        {/*        variant="outlined"*/}
        {/*      >*/}
        {/*        Back*/}
        {/*      </Button>*/}
        {/*      <Button variant="contained" color="primary" onClick={handleNext}>*/}
        {/*        {activeStep === steps.length - 1 ? 'Finish' : 'Next'}*/}
        {/*      </Button>*/}
        {/*    </>*/}
        {/*  )}*/}
        {/* </Box>*/}
      </Box>
    </Box>
  );
}
