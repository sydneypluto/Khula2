import React from 'react';
import './WalletCard.scss'; // optional SCSS

import icongrid from '../../../../../../assets/images/icongrid.png';

function WalletCard({
                      wallet,
                      onClick,
                    }: {
  wallet: {
    logo?: string;
    name?: string;
    accountNumber?: string;
    balance?: number;
    backgroundColor?: string; // e.g. "#97180C" for ABSA
  };
  onClick?: () => void;
}) {
  return (
    <div
      className="wallet-card"
      style={{ backgroundColor: wallet.backgroundColor || '#013333' }}
      onClick={onClick}
    >
      {/* Pattern image absolutely positioned behind */}
      <img className="pattern-image" src={icongrid} alt="pattern" />

      {/* Logo from "wallet.logo" */}
      <img
        className="wallet-logo"
        src={wallet.logo || '/path/to/defaultLogo.png'}
        alt="wallet logo"
      />

      {/* Wallet name */}
      <div className="wallet-name">{wallet.name || 'Wallet'}</div>

      {/* Optional account number */}
      {wallet.accountNumber && (
        <div className="wallet-account-number">{wallet.accountNumber}</div>
      )}

      {/* Balance */}
      <div className="wallet-balance">
        R{wallet.balance?.toLocaleString() ?? '0.00'}
      </div>
    </div>
  );
}

export default WalletCard;
