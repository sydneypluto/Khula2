import React, {useCallback, useMemo} from 'react';
import {WidthProvider, Responsive, Layout, Layouts} from 'react-grid-layout';
import {useSelector, useDispatch} from 'react-redux';

import {RootState} from 'appredux/reducers';
import {rdwSetWidgetLayout, rdwUpdateWidgetSize} from 'appredux/actions';

import {widgetComponentMap} from './index';
import type {WdgId} from './index';
import {reduxSnapItem} from './snapToZones';

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import WidgetFrame from './WidgetFrame';

/* -------- types -------- */
export interface IGridItem extends Layout {
  i: WdgId;
}

/* Width-aware RGL wrapper */
const Grid = WidthProvider(Responsive);

export default function WidgetWorkspace(): React.ReactElement {
  /* 🔑 corrected state slice */
  const {layout} = useSelector((s: RootState) => s.reduxDashboardWidgets);
  const dispatch = useDispatch();

  /* first paint – snap once so UI ≙ store */
  const layouts = useMemo<Layouts>(
    () => ({lg: layout.map(reduxSnapItem)}),
    [layout],
  );

  /* helper (snap → dispatch) */
  const saveLayout = useCallback(
    (items: Layout[]) =>
      dispatch(rdwSetWidgetLayout(items.map(reduxSnapItem) as IGridItem[])),
    [dispatch],
  );

  /* live drag */
  const handleLayoutChange = useCallback(
    (_cur: Layout[], all: Layouts) => {
      if (!all.lg) return;
      saveLayout(all.lg);
    },
    [saveLayout],
  );

  /* drop */
  const handleDragStop = useCallback(
    (lg: Layout[]) => saveLayout(lg),
    [saveLayout],
  );

  return (
    <Grid
      className="widget-grid"
      breakpoints={{lg: 1200}}
      cols={{lg: 9}}
      rowHeight={32}
      layouts={layouts}
      margin={[14, 14]}
      preventCollision={false}
      compactType="vertical"
      isResizable={false}
      draggableHandle=".drag-handle"
      onLayoutChange={handleLayoutChange}
      onDragStop={handleDragStop}
    >
      {layout.map((g) => {
        const Widget = widgetComponentMap[g.i];
        if (!Widget) return null;

        return (
          <div key={g.i} data-grid={reduxSnapItem(g)}>
            <WidgetFrame
              id={g.i}
              onResize={(w: 4 | 5 | 9) => dispatch(rdwUpdateWidgetSize(g.i, w))}
            >
              <Widget />
            </WidgetFrame>
          </div>
        );
      })}
    </Grid>
  );
}
