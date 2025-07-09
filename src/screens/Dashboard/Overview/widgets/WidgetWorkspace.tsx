/*  WidgetWorkspace.tsx  */
import React, {useCallback, useMemo} from 'react';
import {WidthProvider, Responsive, Layout, Layouts} from 'react-grid-layout';
import {useSelector, useDispatch} from 'react-redux';

import {RootState} from 'appredux/reducers';
import {rdwSetWidgetLayout, rdwUpdateWidgetSize} from 'appredux/actions';
import {WdgId} from 'appredux/reducers/reducer-dashboard-widgets';

import {widgetComponentMap} from './index';
import WidgetFrame from './WidgetFrame';
import {snapItem} from './snapToZones';

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

export interface IGridItem extends Layout {
  i: WdgId;
}

const Grid = WidthProvider(Responsive);

export default function WidgetWorkspace(): React.ReactElement {
  const {layout} = useSelector((s: RootState) => s.rdwDashboardWidgets);
  const dispatch = useDispatch();

  /* first paint – snap once so UI ≙ store */
  const layouts = useMemo<Layouts>(
    () => ({lg: layout.map(snapItem)}),
    [layout],
  );

  /* helper (snap → dispatch) */
  const saveLayout = useCallback(
    (items: Layout[]) =>
      dispatch(rdwSetWidgetLayout(items.map(snapItem) as IGridItem[])),
    [dispatch],
  );

  /* live drag */
  const handleLayoutChange = useCallback(
    (_cur: Layout[], all: Layouts) => {
      if (!all.lg) return;
      console.groupCollapsed('🔄 onLayoutChange');
      console.table(all.lg.map(({i, x, w}) => ({id: i, x, w})));
      console.groupEnd();
      saveLayout(all.lg);
    },
    [saveLayout],
  );

  /* drop */
  const handleDragStop = useCallback(
    (lg: Layout[]) => {
      console.groupCollapsed('🖱️  onDragStop (raw)');
      console.table(lg.map(({i, x, w}) => ({id: i, x, w})));
      console.groupEnd();
      saveLayout(lg);
    },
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
          <div key={g.i} data-grid={snapItem(g)}>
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
