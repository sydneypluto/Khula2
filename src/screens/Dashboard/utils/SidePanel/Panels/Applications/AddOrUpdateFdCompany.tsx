import React, {useState} from 'react';
import {Button} from '@material-ui/core';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {
  ISupplierCompanyProfile,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {FdCompanyForm} from 'components/applications/FdCompanyForm';
import {reduxToggleSidePanel} from 'appredux/actions';

const AddOrUpdateFdCompany = (props: {
  user: ISupplierUserProfile;
  company?: ISupplierCompanyProfile;
}) => {
  const [company, setCompany] = useState(props.company);
  const [isLoading, setIsLoading] = useState(false);
  const [
    hasSuccessfullyCreatedCompany,
    setHasSuccessfullyCreatedCompany,
  ] = useState(false);

  const isAdding = !props.company;

  const handleSubmit = (company: Partial<ISupplierCompanyProfile>) => {
    if (!canWrite) return;
    setIsLoading(true);
    new Promise((resolve) => setTimeout(resolve, 1000)) // Mock save function
      .then(() => {
        setHasSuccessfullyCreatedCompany(true);
      })
      .catch((err) => {
        alert('Failed to save company at the moment. Please try again later');
        console.error('Failed to save company', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleCancel = () => {
    reduxToggleSidePanel(false, null);
  };

  const canWrite = true;

  if (hasSuccessfullyCreatedCompany) {
    return (
      <Route
        render={() => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">
                {isAdding
                  ? 'Company added successfully'
                  : 'Company updated successfully'}
              </div>
            </div>
            <div className="btn-container">
              {isAdding && (
                <Button
                  className="primary-btn alt-button"
                  type="submit"
                  variant="outlined"
                  disabled={isLoading}
                  onClick={() => {
                    setCompany(undefined);
                    setHasSuccessfullyCreatedCompany(false);
                  }}
                >
                  Add another company
                </Button>
              )}
              <Button
                className="primary-btn"
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => {
                  reduxToggleSidePanel(false, null);
                }}
              >
                View Companies
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  return (
    <FdCompanyForm
      company={company}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add' : 'Update'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
      readonly={!canWrite}
    />
  );
};

export default AddOrUpdateFdCompany;
