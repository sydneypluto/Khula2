import React from 'react';
import {useHistory} from 'react-router-dom';
import {Box, Typography} from '@material-ui/core';

import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faChevronRight,
  faWheat,
  faMoneyCheck,
  faLayerGroup,
  faFileAlt,
  faCalculator,
} from '@fortawesome/pro-regular-svg-icons';

type MenuSectionProps = {
  customerUserId: string;
};

const MenuSection = (props: MenuSectionProps) => {
  const history = useHistory();
  return (
    <Box className="menu-section card-section">
      <Box className="menu-list" mt={2}>
        {/* Bookkeeping AI */}
        <Box
          className="menu-item"
          onClick={() => {
            history.push(
              `/customers/dashboard/${props.customerUserId}/bookkeeping-ai`,
            );
          }}
        >
          <Box className="icon-container ai-gradient">
            <FontAwesomeIcon icon={faCalculator} />
          </Box>
          <Typography className="menu-label">Bookkeeping AI</Typography>
          <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
        </Box>

        {/* Production plan */}
        <Box className="menu-item">
          <Box className="icon-container">
            <FontAwesomeIcon icon={faWheat} />
          </Box>
          <Typography className="menu-label">Production plan</Typography>
          <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
        </Box>

        {/* Funding applications */}
        <Box
          className="menu-item"
          onClick={() => {
            history.push({
              pathname: `/customers/dashboard/${props.customerUserId}/funding-applications`,
              state: {origin: 'farmers'},
            });
          }}
        >
          <Box className="icon-container">
            <FontAwesomeIcon icon={faMoneyCheck} />
          </Box>
          <Typography className="menu-label">Funding applications</Typography>
          <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
        </Box>

        {/* Programs */}
        <Box className="menu-item">
          <Box className="icon-container">
            <FontAwesomeIcon icon={faLayerGroup} />
          </Box>
          <Typography className="menu-label">Programs</Typography>
          <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
        </Box>

        {/* Reports */}
        <Box className="menu-item">
          <Box className="icon-container">
            <FontAwesomeIcon icon={faFileAlt} />
          </Box>
          <Typography className="menu-label">Reports</Typography>
          <FontAwesomeIcon icon={faChevronRight} className="menu-chevron" />
        </Box>
      </Box>
    </Box>
  );
};

export default MenuSection;
