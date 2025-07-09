/* screens/Dashboard/Overview/RightAsidePanel.tsx
   -------------------------------------------------------------- */
import React, {useState} from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  Typography,
  List,
  ListItem,
  ListItemText,
} from '@material-ui/core';
import {ExpandMore} from '@material-ui/icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faUserPlus,
  faFileInvoice,
  faClipboardList,
} from '@fortawesome/pro-light-svg-icons';
import {Link} from 'react-router-dom';

import './RightAsidePanel.scss';

/* ----------------------------------------------------------- */
/* demo data (swap for real API payloads later)                */
const notifications = [{id: 1, text: 'Licence renewal pending'}];

interface ActivityItem {
  id: number;
  title: string;
  sub: string;
  ts: string;
}

const activityFeed: ActivityItem[] = [
  // {
  //   id: 1,
  //   title: 'New farm application',
  //   sub: 'Bogha Farming',
  //   ts: 'Today 12:34',
  // },
  // {
  //   id: 2,
  //   title: 'New funding application',
  //   sub: 'Sunny Side Farm',
  //   ts: 'Yesterday',
  // },
  // {
  //   id: 3,
  //   title: 'Funding application appro…',
  //   sub: 'Sunny Side Farm',
  //   ts: 'Last week',
  // },
];

/* ----------------------------------------------------------- */
export default function RightAsidePanel(): React.ReactElement {
  const [open, setOpen] = useState<'notif' | 'com' | 'feed'>('feed');

  const makeSummary = (
    label: string,
    id: 'notif' | 'com' | 'feed',
    badge = 0,
  ) => (
    <AccordionSummary
      onClick={() => setOpen(open === id ? ('' as any) : id)}
      expandIcon={<ExpandMore />}
      classes={{content: 'sum-content'}} /* remove default side-padding */
    >
      <Typography className="sum-label">{label}</Typography>

      {badge > 0 && (
        <Badge
          color="primary"
          badgeContent={badge}
          className="notif-badge"
          overlap="circle"
        />
      )}
    </AccordionSummary>
  );

  return (
    <div className="aside-wrapper">
      {/* ───────── accordion block ───────── */}
      <div className="aside-accordions">
        {/* Notifications */}
        <Accordion elevation={0} expanded={open === 'notif'}>
          {makeSummary('Notifications', 'notif', notifications.length)}
          <AccordionDetails classes={{root: 'acc-details'}}>
            <List disablePadding>
              {notifications.map((n) => (
                <ListItem key={n.id} dense>
                  <ListItemText primary={n.text} />
                </ListItem>
              ))}
            </List>
          </AccordionDetails>
        </Accordion>

        {/* Comments */}
        <Accordion elevation={0} expanded={open === 'com'}>
          {makeSummary('Comments', 'com')}
          <AccordionDetails classes={{root: 'acc-details'}}>
            <Typography variant="body2" color="textSecondary">
              No comments yet
            </Typography>
          </AccordionDetails>
        </Accordion>

        {/* Activity feed */}
        <Accordion elevation={0} expanded={open === 'feed'}>
          {makeSummary('Activity feed', 'feed')}
          <AccordionDetails classes={{root: 'acc-details'}}>
            <List disablePadding className="feed-list">
              {activityFeed.map((a) => (
                <ListItem key={a.id}>
                  <ListItemText
                    primary={a.title}
                    secondary={`${a.sub} • ${a.ts}`}
                    primaryTypographyProps={{className: 'feed-title'}}
                  />
                </ListItem>
              ))}
            </List>
          </AccordionDetails>
        </Accordion>
      </div>

      {/* ───────── quick-action tiles ───────── */}
      <nav className="quick-tiles">
        <Link to="/team" className="tile">
          <span className="tile-icon">
            <FontAwesomeIcon icon={faUserPlus} />
          </span>
          <span className="tile-text">Add Team</span>
        </Link>

        <Link to="/orders" className="tile">
          <span className="tile-icon">
            <FontAwesomeIcon icon={faFileInvoice} />
          </span>
          <span className="tile-text">View orders</span>
        </Link>

        <Link to="/quotes" className="tile">
          <span className="tile-icon">
            <FontAwesomeIcon icon={faClipboardList} />
          </span>
          <span className="tile-text">View quotes</span>
        </Link>
      </nav>
    </div>
  );
}
