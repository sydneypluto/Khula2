import MomentUtils from '@date-io/moment';
import {MenuItem, Select, TextField, Typography} from '@material-ui/core';
import {
  KeyboardDatePicker,
  MuiPickersUtilsProvider,
} from '@material-ui/pickers';
import React, {useEffect, useState} from 'react';
import {TFarmField} from '../models';
import {apiGETFARMFIELDS} from '../utils/graph';
import ButtonAddFees from './ButtonAddFees';
import {faTrash} from '@fortawesome/pro-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';

type ProductionPlanProps = {
  farmId: any;
  includeFundingInfo?: boolean;
};

const ProductionPlan = (props: ProductionPlanProps) => {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [farmFields, setFarmFields] = useState<Array<TFarmField>>([]);
  const [selectedFarmFields, setSelectedFarmFields] = useState<
    Array<TFarmField>
  >([]);
  useEffect(() => {
    if (!props.includeFundingInfo) {
      apiGETFARMFIELDS(props.farmId).then((fields) => {
        setFarmFields(fields);
      });
    }
  }, [props.farmId]);
  return (
    <div>
      <div className="title">Production plan</div>
      <MuiPickersUtilsProvider utils={MomentUtils}>
        <>
          <div className="row">
            <div className="col-6">
              <Typography>Hectares</Typography>
            </div>
            <div className="col-6">
              <TextField
                className="input"
                placeholder="Enter hectares"
                variant="outlined"
                fullWidth
              />
            </div>
          </div>
          <div className="row">
            <div className="col-6">
              <Typography>Estimated yield</Typography>
            </div>
            <div className="col-6">
              <TextField
                className="input"
                placeholder="Enter yield"
                variant="outlined"
                fullWidth
              />
            </div>
          </div>
          <div className="row">
            <div className="col-6">
              <Typography>Irrigation</Typography>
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
                {['Irrigated', 'Dryland', 'Mixed'].map((preference) => (
                  <MenuItem key={preference} value={preference}>
                    {preference}
                  </MenuItem>
                ))}
              </Select>
            </div>
          </div>
          <div className="row">
            <div className="col-6">
              <Typography>Plant date</Typography>
            </div>
            <div className="col-6">
              <KeyboardDatePicker
                autoOk
                variant="inline"
                inputVariant="outlined"
                label="Start Date"
                format="DD/MM/yyyy"
                value={startDate}
                onChange={(date) => setStartDate(date)}
                className={'date-picker'}
                fullWidth
              />
            </div>
          </div>
          <div className="row">
            <div className="col-6">
              <Typography>Est. Supply Date</Typography>
            </div>
            <div className="col-6">
              <KeyboardDatePicker
                autoOk
                variant="inline"
                inputVariant="outlined"
                label="Start Date"
                format="DD/MM/yyyy"
                value={endDate}
                onChange={(date) => setEndDate(date)}
                className={'date-picker'}
                fullWidth
              />
            </div>
          </div>
          {farmFields.length > 0 && !props.includeFundingInfo && (
            <>
              <div className="title">Farm fields</div>
              {selectedFarmFields.map((field) => (
                <div className="row" key={field.id}>
                  <div className="col-6">{field.info.fieldName}</div>
                  <div className="col-6">
                    <FontAwesomeIcon
                      icon={faTrash}
                      className="pointer"
                      onClick={() =>
                        setSelectedFarmFields(
                          selectedFarmFields.filter((f) => f.id !== field.id),
                        )
                      }
                    />
                  </div>
                </div>
              ))}
              {selectedFarmFields.length !== farmFields.length && (
                <div className="row">
                  <div className="col-6"></div>
                  <div className="col-6">
                    <ButtonAddFees
                      title="Add field"
                      options={
                        farmFields?.map((field) => ({
                          name: field.info.fieldName,
                          ...field,
                        })) || []
                      }
                      selectedOptions={selectedFarmFields}
                      onSelect={(field) =>
                        setSelectedFarmFields([...selectedFarmFields, field])
                      }
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </>
      </MuiPickersUtilsProvider>
    </div>
  );
};

export default ProductionPlan;
