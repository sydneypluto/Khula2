import React, {useMemo, useState} from 'react';
import {useSelector, useDispatch} from 'react-redux';
import {Snackbar, IconButton as MIconButton} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';

import {RootState} from 'appredux/reducers';
import {widgetComponentMap} from 'screens/Dashboard/Overview/widgets';
import {
  rdwAddWidget,
  rdwRemoveWidget,
  rdwSetWidgetLayout,
} from 'appredux/actions';

import './CustomizeOverviewPanel.scss';

/* ----------------------------------------------------------- */
type WidgetKey = keyof typeof widgetComponentMap;

/* ----------------------------------------------------------- */
export default function CustomizeOverviewPanel(): React.ReactElement {
  /* Redux ---------------------------------------------------- */
  const {layout} = useSelector((s: RootState) => s.reduxDashboardWidgets);
  const dispatch = useDispatch();

  /* which widgets are already on the dashboard? -------------- */
  const present = useMemo(
    () => new Set<WidgetKey>(layout.map((l) => l.i as WidgetKey)),
    [layout],
  );

  const allKeys = useMemo(
    () => Object.keys(widgetComponentMap) as WidgetKey[],
    [],
  );

  /* Snackbar ------------------------------------------------- */
  const [snack, setSnack] = useState({open: false, msg: ''});
  const showSnack = (msg: string) => setSnack({open: true, msg});

  /* CTA handlers -------------------------------------------- */
  const addWidget = (id: WidgetKey) => {
    dispatch(rdwAddWidget(id as any));
    showSnack('Widget added');
  };
  const removeWidget = (id: WidgetKey) => {
    dispatch(rdwRemoveWidget(id as any));
    showSnack('Widget removed');
  };

  /* Empty-state (all widgets already present) ---------------- */
  const allAdded = allKeys.every((k) => present.has(k));

  /* ---------------------------------------------------------- */
  return (
    <section className="cso-body">
      <h3 className="cso-section">Widgets</h3>
      <p className="cso-copy">
        Click <strong>add</strong> or <strong>remove</strong> widgets below. You
        can still reorder them directly on the overview screen.
      </p>

      {allAdded ? (
        /* Empty-state ---------------------------------------- */
        <div className="cso-empty">
          <div className="glyph" />
          <p>All available widgets are already on your overview.</p>
          <button
            className="btn-manage"
            onClick={() => dispatch(rdwSetWidgetLayout(layout))}
          >
            Manage layout
          </button>
        </div>
      ) : (
        /* Widget cards -------------------------------------- */
        <div className="cso-list">
          {allKeys.map((id) => {
            const isAdded = present.has(id);
            const niceName = id
              .replace(/([A-Z])/g, ' $1')
              .replace(/^./, (c) => c.toUpperCase());

            return (
              <article key={id} className="cso-card">
                {/* Title + skeleton preview */}
                <div className="card-main">
                  <header className="card-title">{niceName}</header>
                  <div className="card-skel">
                    <div />
                    <div />
                    <div />
                  </div>
                </div>

                {/* CTA */}
                {isAdded ? (
                  <button
                    className="btn-remove"
                    onClick={() => removeWidget(id)}
                  >
                    Remove
                  </button>
                ) : (
                  <button className="btn-add" onClick={() => addWidget(id)}>
                    + Add
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* MUI Snackbar (top-center by default) */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        message={snack.msg}
        onClose={() => setSnack({...snack, open: false})}
        action={
          <MIconButton
            size="small"
            aria-label="close"
            color="inherit"
            onClick={() => setSnack({...snack, open: false})}
          >
            <CloseIcon fontSize="small" />
          </MIconButton>
        }
      />
    </section>
  );
}
