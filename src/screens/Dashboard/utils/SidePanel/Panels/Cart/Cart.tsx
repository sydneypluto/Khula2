import React from 'react'
import { connect } from 'react-redux';
import { ICartItem } from 'constants/interfaces';
import { Button } from 'components/index';
import ShoppingCart from './utils/ShoppingCart/ShoppingCart';
type CartProps = {
    cart:Array<ICartItem>
}
class Cart extends React.Component<CartProps> {
    render() {
        const { cart } = this.props
        return (
            <div className="cart-container column panel-child">
                <div className="body">
                    <div className="heading f-22 font-weight-300">Your Cart</div>
                    <ShoppingCart loop/>
                </div>
                {
                    cart.length>0 &&
                    <div className="footer">
                        <Button title="Checkout" disabled={cart.length===0} secondary onClick={()=>null}/>
                    </div>
                }
            </div>
        )
    }
}

function mapStateToProps(state: any) {
    return ({
        cart: state.cart?state.cart.cart:[],
    });
}
export default connect(mapStateToProps)(Cart)