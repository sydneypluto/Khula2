import {IFarmInputInvoice} from 'constants/interfaces';
import Typography from '@material-ui/core/Typography';
import {Avatar, Card, CardContent, CardHeader} from '@material-ui/core';
import React from 'react';

export function FarmInformation(props: {invoice: IFarmInputInvoice}) {
  const invoice = props.invoice;
  const farmer = invoice.farmer;
  const farmerFullName = farmer.name + ' ' + farmer.surname;

  return (
    <div className="farm-information-container">
      <Card variant="outlined" className="farm-information-card">
        <CardHeader
          avatar={
            <Avatar src={farmer.image}>{farmerFullName.charAt(0)}</Avatar>
          }
          title={farmerFullName}
          subheader={farmer.farm?.name}
        />
        <CardContent>
          <div className="row">
            <div style={{flex: 1}}>
              <Typography variant="body2" component="p" gutterBottom>
                {farmer.email}
              </Typography>
              <Typography
                variant="body2"
                component="p"
                color="textSecondary"
                gutterBottom
              >
                {farmer.phone}
              </Typography>
            </div>
            <div style={{flex: 1}}>
              {!!farmer.farm?.province && (
                <Typography
                  variant="body2"
                  component="p"
                  color="textSecondary"
                  gutterBottom
                >
                  {farmer.farm?.province}
                </Typography>
              )}
              <Typography variant="body2" component="p" color="textSecondary">
                {farmer.farm?.sizeHectares} Hectares
              </Typography>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
