import {
  Paper,
  Box,
  TextField,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  Checkbox,
  ListItemText,
} from '@material-ui/core';
import React from 'react';
import SearchIcon from '@material-ui/icons/Search';
import TuneIcon from '@material-ui/icons/Tune';
import DescriptionIcon from '@material-ui/icons/Description';
import NoteAddIcon from '@material-ui/icons/NoteAdd';
import {IPolygonData} from 'constants/interfaces';
import {FieldOverview} from 'screens/Dashboard/Customers/CustomerDetail/CustomerDashboardMapping/components/FieldOverview';
interface FieldViewProps {
  fields: IPolygonData[];
  farmName: string;
}

export const FieldView = (props: FieldViewProps) => {
  const [checked, setChecked] = React.useState<string[]>([]);
  const [viewField, setViewField] = React.useState<boolean>(false);
  const [fieldData, setFieldData] = React.useState<IPolygonData | null>(null);
  const fields = props.fields;

  const handleToggle = (value: IPolygonData) => () => {
    // const currentIndex = checked.findIndex(item=>item);
    // const newChecked = [...checked];
    //
    // if (currentIndex === -1) {
    //   newChecked.push(value);
    // } else {
    //   newChecked.splice(currentIndex, 1);
    // }
    //
    // setChecked(newChecked);
  };
  return (
    <>
      <Box
        display="flex"
        alignItems="center"
        mb={5}
        border="1px solid #ccc"
        borderRadius={20}
        px={1.5}
        width={360}
      >
        <SearchIcon color="primary" />
        <TextField
          placeholder="Search location"
          variant="standard"
          fullWidth
          InputProps={{disableUnderline: true}}
        />
      </Box>
      <Paper>
        {!viewField ? (
          <Box alignItems="center" mb={2}>
            <img
              src="https://via.placeholder.com/40"
              alt="profile"
              style={{width: 40, height: 40, borderRadius: '50%'}}
            />
            <Typography variant="h6" style={{marginLeft: 12, fontWeight: 700}}>
              {props.farmName}
            </Typography>
            <Box
              ml={1}
              width={10}
              height={10}
              borderRadius="50%"
              bgcolor="green"
            />

            <Box display="flex" justifyContent="space-between" mb={2}>
              <Paper
                style={{
                  padding: 12,
                  flex: 1,
                  textAlign: 'center',
                  marginRight: 8,
                  borderRadius: 16,
                  backgroundColor: '#D4ECEB',
                }}
              >
                <DescriptionIcon />
                <Typography variant="body2" style={{fontWeight: 600}}>
                  View data log
                </Typography>
              </Paper>
              <Paper
                style={{
                  padding: 12,
                  flex: 1,
                  textAlign: 'center',
                  borderRadius: 16,
                  backgroundColor: '#D4ECEB',
                }}
              >
                <NoteAddIcon />
                <Typography variant="body2" style={{fontWeight: 600}}>
                  Generate report
                </Typography>
              </Paper>
            </Box>

            {/* Search Field */}
            <Box
              display="flex"
              alignItems="center"
              border="1px solid #ccc"
              borderRadius={12}
              px={1.5}
              mb={2}
            >
              <SearchIcon color="primary" />
              <TextField
                placeholder="Search field"
                variant="standard"
                fullWidth
                InputProps={{disableUnderline: true}}
              />
              <IconButton>
                <TuneIcon />
              </IconButton>
            </Box>
            {/* Field list */}
            <List dense style={{overflowY: 'auto', maxHeight: 400}}>
              {fields.map((field, index) => {
                const labelId = `checkbox-list-label-${index}`;
                const disabled = false; // index === fields.length - 1;

                return (
                  <ListItem
                    key={labelId}
                    button={!disabled}
                    disabled={disabled}
                    onClick={() => {
                      handleToggle(field);
                      setViewField(true);
                      setFieldData(field);
                    }}
                    divider
                  >
                    <ListItemIcon>
                      <Checkbox
                        edge="start"
                        tabIndex={-1}
                        disableRipple
                        disabled={disabled}
                        inputProps={{'aria-labelledby': labelId}}
                      />
                    </ListItemIcon>
                    <ListItemText
                      id={labelId}
                      primary={`Field #${field?.info?.fieldName ?? index}`}
                      primaryTypographyProps={{
                        style: {
                          color: disabled ? '#ccc' : '#003D2A',
                          fontWeight: 600,
                        },
                      }}
                    />
                    {!disabled && <Typography>{'>'}</Typography>}
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ) : (
          <>
            {
              fieldData&&<FieldOverview
                name={fieldData?.info?.fieldName ?? 'Field 1'}
                crop={fieldData?.info?.produce?.name ?? 'Maize'}
                areaHa={fieldData?.info?.hectares ?? 10}
                variety={fieldData?.info?.variety ?? 'Variety 1'}
                planted="15 November 2023"
                population={fieldData?.info?.plantPopulation?.toString() ?? ''}
                irrigation={fieldData?.info?.irrigation ?? 'Drip'}
                yield={
                  fieldData?.info?.expectedYield?.toString() + ' tons/ha' ?? ''
                }
                onBack={() => setViewField(false)}
                buyer="Tiger Brands"
                funder="Land Bank"
                risks={[
                  {label: 'NDVI', level: 'High'},
                  {label: 'Moisture', level: 'Low'},
                  {label: 'Chlorophyll', level: 'Mid'},
                  {label: 'Weather', level: 'Low'},
                  {label: 'Disease', level: 'Mid'},
                ]}
              />
            }
          </>
        )}
      </Paper>
    </>
  );
};
