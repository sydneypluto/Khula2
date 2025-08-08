import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {Layout, Layouts, Responsive, WidthProvider} from 'react-grid-layout';
import {useDispatch, useSelector} from 'react-redux';

import {RootState} from 'appredux/reducers';
import {rdwSetWidgetLayout, rdwUpdateWidgetSize} from 'appredux/actions';

import type {WdgId} from './index';
import {widgetComponentMap} from './index';
import {reduxSnapItem} from './snapToZones';

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import WidgetFrame from './WidgetFrame';
import {apiGetWidgets, apiReplaceSupplierWidgets} from 'constants/Api';
import {IWidgetInput} from 'constants/interfaces';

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

  const [loadingLayout, setLoadingLayout] = useState(true);

  /* helper (snap → dispatch) */
  const saveLayout = useCallback(
    (items: Layout[]) => {
      if (loadingLayout) return;
      const snappedLayout = items.map(reduxSnapItem) as IGridItem[];
      apiReplaceSupplierWidgets(
        snappedLayout.map(
          (item) =>
            ({
              name: item.i as WdgId,
              x: item.x,
              y: item.y,
              width: item.w,
              height: item.h,
            } as IWidgetInput),
        ),
      ).catch((error) => {
        alert(
          'Failed to save widget layout at the moment. Please try again later.',
        );
        console.error('Failed to save widget layout:', error);
      });
      dispatch(rdwSetWidgetLayout(snappedLayout));
    },
    [dispatch, loadingLayout],
  );

  useEffect(() => {
    apiGetWidgets()
      .then((widgets) => {
        if (!widgets || !widgets.length) {
          console.info('No widgets saved, using default layout');
          return;
        }
        const items = widgets.map(
          (widget) =>
            ({
              i: widget.name as WdgId,
              x: widget.x,
              y: widget.y,
              w: widget.width,
              h: widget.height,
            } as IGridItem),
        );
        dispatch(rdwSetWidgetLayout(items.map(reduxSnapItem) as IGridItem[]));
      })
      .finally(() => setLoadingLayout(false));
  }, []);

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
