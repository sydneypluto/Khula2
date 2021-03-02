import React from 'react';
import {ICartItem, IVoucherTypeCreation} from 'constants/interfaces';
import {
  _CleanCategoriesStringArray,
  _NumberWithSpaces,
  _ToTitleCase,
} from 'constants/index';

type LineItemProps = {
  item: ICartItem;
  index: number;
};

export default class LineItem extends React.Component<LineItemProps> {
  state: {
    profilePicture: string;
  } = {
    profilePicture: '',
  };

  componentDidMount() {
    this.setState({profilePicture: this.props.item.farmer.image});
  }

  onError() {
    this.setState({profilePicture: `http://khula.co.za/images/user.png`});
  }

  render() {
    const {item, index} = this.props;
    const {profilePicture} = this.state;
    return (
      <div className="row center-row item-line f-12" key={index}>
        <div className="f-16 font-weight-400 number">{index + 1}</div>
        <div className="row center-row inner">
          <div className="row center-row details">
            <img
              className="w-18 h-18 k-card-lg k-rounded"
              src={profilePicture}
              onError={() => this.onError()}
              alt="profile"
            />
            <div className="column info">
              <span className="font-weight-400 name">
                {item.farmer
                  ? _ToTitleCase(`${item.farmer.name} ${item.farmer.surname}`)
                  : ''}
              </span>
              <span className="font-weight-200 f-10">
                {_CleanCategoriesStringArray(
                  item.category
                    .map((it: IVoucherTypeCreation) =>
                      it.name ? it.name : it.description,
                    )
                    .join(', '),
                )}
              </span>
            </div>
          </div>
          <span className="amount font-weight-400">
            R{_NumberWithSpaces(item.amount)}
          </span>
        </div>
      </div>
    );
  }
}
