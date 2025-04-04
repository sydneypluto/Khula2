import {Button} from '@material-ui/core';
import React, {useState, useMemo, useCallback} from 'react';
import Stepper from '@material-ui/core/Stepper';
import Step from '@material-ui/core/Step';
import StepLabel from '@material-ui/core/StepLabel';
import {
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/pro-regular-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import ContractType from './components/ContractType';
import CropAndParties from './components/CropAndParties';
import Pricing from './components/Pricing';
import Delivery from './components/Delivery';
import ProductionPlan from './components/ProductionPlan';
import FundingTermSheet from './components/FundingTermSheet';
import {IGenericType, IUser} from 'constants/interfaces';
import {ISimpleProduceItem} from './models';

type AddContractsProps = {
  data: {
    farmId: any;
  };
};

enum Steps {
  ContractType = 'Contract Type',
  PartiesAndCrop = 'Parties and crop',
  Pricing = 'Pricing',
  DeliveryAndStorage = 'Delivery and storage',
  ProductionPlan = 'Production plan',
  FundingTermSheet = 'Funding term sheet',
}
const allSteps = [
  Steps.ContractType,
  Steps.PartiesAndCrop,
  Steps.Pricing,
  Steps.DeliveryAndStorage,
  Steps.ProductionPlan,
  Steps.FundingTermSheet,
];

const AddContracts = (props: AddContractsProps) => {
  const [activeStep, setActiveStep] = useState<Steps>(Steps.ContractType);
  const [contractType, setContractType] = useState<IGenericType>();
  const [includeFundingInfo, setIncludeFundingInfo] = useState<boolean>();
  const [buyer, setBuyer] = useState<IUser>();
  const [produce, setProduce] = useState<ISimpleProduceItem>();
  const [variety, setVariety] = useState<IGenericType>();
  const [fees, setFees] = useState<Array<{id: string; amount?: string}>>([]);
  const [price, setPrice] = useState<string>('');
  const [pricePer, setPricePer] = useState<string>('');

  const steps = useMemo(() => {
    if (includeFundingInfo) return allSteps;
    return allSteps.slice(0, 5);
  }, [includeFundingInfo]);
  const isLastStep = useMemo(
    () => steps.indexOf(activeStep) === steps.length - 1,
    [activeStep, steps],
  );

  const handleNextStep = useCallback(() => {
    const isLastStep = steps.indexOf(activeStep) === steps.length - 1;
    if (isLastStep) {
      setActiveStep(Steps.ContractType);
      // return;
    }
    setActiveStep(steps[steps.indexOf(activeStep) + 1]);
  }, [activeStep, steps, isLastStep]);
  const handleBackStep = useCallback(() => {
    setActiveStep(steps[steps.indexOf(activeStep) - 1]);
  }, [activeStep, steps, isLastStep]);

  return (
    <div className="contracts-panel">
      <Stepper
        className="stepper-container"
        activeStep={steps.indexOf(activeStep)}
        variant="outlined"
        style={{
          backgroundColor: 'transparent',
          border: 'none',
          padding: '0 20px',
          marginBottom: 30,
        }}
      >
        {steps.map((label) => {
          return (
            <Step key={label}>
              <StepLabel>
                <div style={{fontSize: 8}}>{label}</div>
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
      <div className="panel-content-container">
        {activeStep === Steps.ContractType && (
          <ContractType
            contractType={contractType}
            includeFundingInfo={includeFundingInfo}
            onIncludeFundingInfo={(value) => setIncludeFundingInfo(value)}
            onContractType={(value) => setContractType(value)}
          />
        )}
        {activeStep === Steps.PartiesAndCrop && (
          <CropAndParties
            buyer={buyer}
            produce={produce}
            variety={variety}
            onBuyer={(value) => setBuyer(value)}
            onProduce={(value) => setProduce(value)}
            onVariety={(value) => setVariety(value)}
          />
        )}
        {activeStep === Steps.Pricing && (
          <Pricing
            fees={fees as any}
            onFees={setFees}
            pricePer={pricePer}
            onPricePer={setPricePer}
            price={price}
            onPrice={setPrice}
          />
        )}
        {activeStep === Steps.DeliveryAndStorage && <Delivery />}
        {activeStep === Steps.ProductionPlan && (
          <ProductionPlan
            farmId={props.data.farmId}
            includeFundingInfo={includeFundingInfo}
          />
        )}
        {activeStep === Steps.FundingTermSheet && <FundingTermSheet />}
      </div>
      <div className="panel-footer">
        {activeStep !== Steps.ContractType && (
          <Button
            variant="contained"
            size="medium"
            className="footer-button"
            onClick={handleBackStep}
          >
            <FontAwesomeIcon
              icon={faChevronLeft}
              style={{
                fontSize: '14px',
                marginRight: '10px',
              }}
            />
            Back
          </Button>
        )}
        <div style={{flex: 1}} />
        <Button
          variant="contained"
          size="medium"
          className="footer-button"
          onClick={handleNextStep}
        >
          {isLastStep ? 'Submit' : 'Next'}
          <FontAwesomeIcon
            icon={faChevronRight}
            style={{
              fontSize: '14px',
              marginLeft: '10px',
            }}
          />
        </Button>
      </div>
    </div>
  );
};

export default AddContracts;
