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
interface FieldViewProps {
  farmNames: string[];
  
}

export const FieldView = (props: FieldViewProps) => {
  const [checked, setChecked] = React.useState<string[]>([]);

const fieldNames = props.farmNames;

  const handleToggle = (value: string) => () => {
    const currentIndex = checked.indexOf(value);
    const newChecked = [...checked];

    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }

    setChecked(newChecked);
  };
  return (
    <>
      <Paper>
        <Box
          display="flex"
          alignItems="center"
          mb={2}
          border="1px solid #ccc"
          borderRadius={12}
          px={1.5}
          background="white"
        >
          <SearchIcon color="primary" />
          <TextField
            placeholder="Search location"
            variant="standard"
            fullWidth
            InputProps={{disableUnderline: true}}
          />
        </Box>
      </Paper>
      <Paper>
        <Box alignItems="center" mb={2}>
          <img
            src="https://via.placeholder.com/40"
            alt="profile"
            style={{width: 40, height: 40, borderRadius: '50%'}}
          />
          <Typography variant="h6" style={{marginLeft: 12, fontWeight: 700}}>
            Bogha Farming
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
            {fieldNames.map((field, index) => {
              const labelId = `checkbox-list-label-${field}`;
              const disabled = index === fieldNames.length - 1;

              return (
                <ListItem
                  key={field + index}
                  button={!disabled}
                  disabled={disabled}
                  onClick={!disabled ? handleToggle(field) : undefined}
                  divider
                >
                  <ListItemIcon>
                    <Checkbox
                      edge="start"
                      checked={checked.indexOf(field) !== -1}
                      tabIndex={-1}
                      disableRipple
                      disabled={disabled}
                      inputProps={{'aria-labelledby': labelId}}
                    />
                  </ListItemIcon>
                  <ListItemText
                    id={labelId}
                    primary={field}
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
      </Paper>
    </>
  );
};
