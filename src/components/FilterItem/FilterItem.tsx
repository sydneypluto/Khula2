import React from 'react';
import {IGenericType} from 'constants/interfaces';

type FilterItemProps = {
  name?: string;
  items: Array<IGenericType>;
  onSelectOption?: (option: IGenericType) => any;
  onClearSelect?: () => any;
};
export default class FilterItem extends React.Component<FilterItemProps> {
  state: {
    selected?: IGenericType;
    showFilterItems: boolean;
    visitedFilterItems: boolean;
  } = {
    showFilterItems: false,
    visitedFilterItems: false,
  };

  onSelect(filter: IGenericType) {
    const {onSelectOption} = this.props;
    this.setState({selected: filter, showFilterItems: false}, () => {
      if (onSelectOption) {
        onSelectOption(filter);
      }
    });
  }

  onClear() {
    const {onClearSelect} = this.props;
    this.setState({selected: undefined, showFilterItems: false}, () => {
      if (onClearSelect) {
        onClearSelect();
      }
    });
  }

  onLeave() {
    if (!this.state.visitedFilterItems) {
      this.setState({showFilterItems: false});
    }
  }

  render() {
    const {name, items} = this.props;
    const {showFilterItems, selected} = this.state;

    return (
      <div className="khula-filter-item-container">
        <div
          className={`filter-item-bullet row pointer${
            selected ? ' selected' : ''
          }`}
          onClick={() => this.setState({showFilterItems: !showFilterItems})}
          onMouseLeave={() =>
            showFilterItems ? setTimeout(() => this.onLeave(), 100) : null
          }
        >
          <div className="row">
            <span className="filter-item-name title">
              {name}
              {selected ? ':' : ''}
            </span>
            {selected && (
              <span className="filter-item-name">
                {selected.name ? selected.name : selected.type}
              </span>
            )}
          </div>
          <span
            onClick={() => (selected ? this.onClear() : null)}
            className={`icon icon-${
              selected
                ? 'cross'
                : showFilterItems
                ? 'chevron-up'
                : 'chevron-down'
            }`}
          ></span>
        </div>
        <div
          className={`filter-item-list${
            showFilterItems ? ' open' : ' closed'
          } items-${items.length}`}
          onMouseLeave={() =>
            this.setState({showFilterItems: false, visitedFilterItems: false})
          }
          onMouseEnter={() => this.setState({visitedFilterItems: true})}
        >
          {items.map((filter: IGenericType, index: number) => (
            <span
              className={`filter-item pointer${
                selected ? (selected.id === filter.id ? ' selected' : '') : ''
              }`}
              key={index}
              onClick={() => this.onSelect(filter)}
            >
              {filter.name ? filter.name : filter.type}
            </span>
          ))}
        </div>
      </div>
    );
  }
}
