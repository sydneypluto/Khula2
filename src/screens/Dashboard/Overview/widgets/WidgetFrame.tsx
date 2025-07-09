/*  WidgetFrame.tsx
    — one reusable “chrome” wrapper for every dashboard widget          */
import React, {forwardRef, useState} from 'react';
import {IconButton, Menu, MenuItem, Divider} from '@material-ui/core';
import MoreVertIcon from '@material-ui/icons/MoreVert';

import {useDispatch} from 'react-redux';
import {rdwRemoveWidget} from 'appredux/actions';

/*  NOTE ──────────────────────────────────────────────────────────
    • The widget map (screens/Dashboard/Overview/widgets/index.ts)
      now contains *more* IDs than the dashboard-layout reducer.
    • We therefore import the two unions separately and cast when
      dispatching the “remove” action so TypeScript is happy.       */
import {
  WdgId as WdgIdAll, // superset (UI layer)
} from 'screens/Dashboard/Overview/widgets';
import {
  WdgId as WdgIdStore, // subset used by the reducer
} from 'appredux/reducers/reducer-dashboard-widgets';

import './WidgetFrame.scss';

/* ---------- props ---------- */
interface IProps {
  id: WdgIdAll;
  children: React.ReactNode;
  onResize(w: 4 | 5 | 9): void;
}

/* ---------- component ---------- */
const WidgetFrame = forwardRef<HTMLDivElement, IProps>(
  ({id, children, onResize}, ref) => {
    const [anchor, setAnchor] = useState<null | HTMLElement>(null);
    const dispatch = useDispatch();

    /* close the dropdown */
    const close = () => setAnchor(null);

    /* remove widget from the dashboard */
    const handleRemove = () => {
      /*  Cast the wider UI-level ID down to the subset the reducer
          knows about — at runtime they’re the same string value.   */
      dispatch(rdwRemoveWidget(id as unknown as WdgIdStore));
      close();
    };

    return (
      <div ref={ref} className="widget-frame">
        {/* draggable strip */}
        <div className="drag-handle" />

        {/* ︙ menu trigger */}
        <IconButton
          className="widget-menu"
          size="small"
          onClick={(e) => setAnchor(e.currentTarget)}
        >
          <MoreVertIcon fontSize="small" />
        </IconButton>

        {/* dropdown menu */}
        <Menu anchorEl={anchor} open={!!anchor} onClose={close}>
          {[4, 5, 9].map((w) => (
            <MenuItem
              key={w}
              onClick={() => {
                onResize(w as 4 | 5 | 9);
                close();
              }}
            >
              {w === 9 ? 'Full (9)' : `Half (${w})`}
            </MenuItem>
          ))}

          <Divider />

          <MenuItem onClick={handleRemove} style={{color: '#c62828'}}>
            Remove widget
          </MenuItem>
        </Menu>

        {/* widget body */}
        <div className="frame-body">{children}</div>
      </div>
    );
  },
);

WidgetFrame.displayName = 'WidgetFrame';
export default WidgetFrame;
