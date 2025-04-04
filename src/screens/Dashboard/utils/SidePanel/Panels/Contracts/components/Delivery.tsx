import React, {useEffect, useState} from 'react';
import {MenuItem, Select, Typography} from '@material-ui/core';
import {
  apiGETPURCHASEORDERDELIVERYTERMS,
  apiGETPURCHASEORDERDELIVERYPREFERENCES,
} from '../utils/graph';
import {IGenericType} from 'constants/interfaces';
type DeliveryProps = {};

const Delivery = (props: DeliveryProps) => {
  const [termsOptions, setTermsOptions] = useState<Array<IGenericType>>([]);
  const [selectedTerm, setSelectedTerm] = useState<IGenericType>();
  const [preferencesOptions, setPreferencesOptions] = useState<
    Array<IGenericType>
  >([]);
  const [selectedPreference, setSelectedPreference] = useState<IGenericType>();
  useEffect(() => {
    apiGETPURCHASEORDERDELIVERYTERMS().then(setTermsOptions);
    apiGETPURCHASEORDERDELIVERYPREFERENCES().then(setPreferencesOptions);
  }, []);
  useEffect(() => {
    console.log('selectedTerm', selectedTerm);
  }, [selectedTerm]);
  useEffect(() => {
    console.log('selectedPreference', selectedPreference);
  }, [selectedPreference]);
  return (
    <div>
      <div className="title">Delivery and storage</div>
      <div className="row">
        <div className="col-6">
          <Typography>Delivery terms</Typography>
        </div>
        <div className="col-6">
          <Select
            // value={value}
            // onChange={onChange}
            placeholder="Select service"
            fullWidth
            variant="outlined"
            style={{height: 40}}
          >
            {termsOptions.map((term) => (
              <MenuItem
                key={term.id}
                value={term.id}
                onClick={() => setSelectedTerm(term)}
              >
                {term.name}
              </MenuItem>
            ))}
          </Select>
        </div>
      </div>
      <div className="row">
        <div className="col-6">
          <Typography>Logistics</Typography>
        </div>
        <div className="col-6">
          <Select
            // value={value}
            // onChange={onChange}
            placeholder="Select service"
            fullWidth
            variant="outlined"
            style={{height: 40}}
          >
            {preferencesOptions.map((preference) => (
              <MenuItem
                key={preference.id}
                value={preference.id}
                onClick={() => setSelectedPreference(preference)}
              >
                {preference.name}
              </MenuItem>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
};

export default Delivery;
