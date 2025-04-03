import React, {useState, useEffect} from 'react';
import {Link, useParams, useLocation} from 'react-router-dom';
import './WalletScreen.scss';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
  faEdit,
  faPlus,
  faArrowRight,
  faSearch,
} from '@fortawesome/pro-regular-svg-icons';
import {reduxToggleSidePanel} from 'appredux/actions';
import {ESidePanelView} from 'constants/index';
import {
  apiGetAccountRestrictions,
  apiGetAccountStatement,
  apiGetDepotOrder,
  apiGetInvoiceSupportingDocuments,
} from 'constants/Api';
import {EGPAY_ACCOUNT_TYPE} from 'constants/interfaces';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Typography,
  Paper,
  Divider,
  Snackbar, // NEW import
} from '@material-ui/core'; // from @material-ui/core, where MUI v4 places <Snackbar>
// If using MUI v5, it's imported from @mui/material/Snackbar

interface IWalletAccount {
  id: string;
  name: string;
  accountNumber: string | null;
  balance: number;
  accountType?: EGPAY_ACCOUNT_TYPE;
}

interface IRestriction {
  id: string;
  subCategory: {
    id: string;
    name: string;
    image?: string;
  };
  restictionAmount: number;
}

interface IStatementTransaction {
  TransactionDate: string;
  Description?: string;
  Amount: number;
  InvoiceNumber?: string;
  Reference?: string; // We'll parse this instead
}

function WalletScreen() {
  const {customerUserId} = useParams<{customerUserId: string}>();
  const location = useLocation<{
    wallets?: IWalletAccount[];
    selectedWalletId?: string;
  }>();

  const {wallets = [], selectedWalletId} = location.state || {};
  console.log('wallets in wallet screen', wallets);

  // State for chosen wallet & data
  const [selectedWallet, setSelectedWallet] = useState<IWalletAccount | null>(
    null,
  );
  const [restrictions, setRestrictions] = useState<IRestriction[]>([]);
  const [loadingRestrictions, setLoadingRestrictions] = useState(false);
  const [transactions, setTransactions] = useState<IStatementTransaction[]>([]);
  const [loadingStatement, setLoadingStatement] = useState(false);
  const [openingBalance, setOpeningBalance] = useState<number>(0);
  const [closingBalance, setClosingBalance] = useState<number>(0);

  // Date filters
  const [startDate, setStartDate] = useState<string>('2025-01-01');
  const [endDate, setEndDate] = useState<string>('2025-01-31');
  const [searchInvoice, setSearchInvoice] = useState<string>('');

  // Invoice details modal
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [loadingInvoiceData, setLoadingInvoiceData] = useState(false);
  const [invoiceDetails, setInvoiceDetails] = useState<any>(null);

  // Invoice supporting docs
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [invoiceDocs, setInvoiceDocs] = useState<any[]>([]);

  // NEW: state for showing a toast
  const [toastMessage, setToastMessage] = useState<string>(''); // empty string = closed

  // 1) If a wallet isn't selected yet, pick from state or fallback to first
  useEffect(() => {
    if (wallets.length > 0 && !selectedWallet) {
      const preSelected =
        wallets.find((w) => w.id === selectedWalletId) || wallets[0];
      setSelectedWallet(preSelected);
    }
  }, [wallets, selectedWalletId, selectedWallet]);

  // 2) Fetch restrictions & statement
  useEffect(() => {
    if (!selectedWallet) return;

    const accountId = selectedWallet.id;
    const accountType = (selectedWallet.accountType ?? 'TPFM') as any;

    // A) restrictions
    setLoadingRestrictions(true);
    apiGetAccountRestrictions(accountId)
      .then((data) => {
        console.log('Fetched restrictions:', data);
        setRestrictions(data);
      })
      .catch((err) => {
        console.error('Error fetching restrictions:', err);
        setRestrictions([]);
      })
      .finally(() => setLoadingRestrictions(false));

    // B) statement
    setLoadingStatement(true);
    apiGetAccountStatement(accountId, accountType, startDate, endDate)
      .then((result) => {
        console.log('Fetched statement:', result);
        const statementArray = result.Statement || [];
        setTransactions(statementArray);

        const totalTxs = statementArray.reduce(
          (sum, tx) => sum + (tx.Amount || 0),
          0,
        );
        const openBal = (result.AvailableBalance ?? 0) - totalTxs;
        setOpeningBalance(openBal);
        setClosingBalance(result.AvailableBalance ?? 0);
      })
      .catch((err) => {
        console.error('Error fetching statement:', err);
        setTransactions([]);
      })
      .finally(() => setLoadingStatement(false));
  }, [selectedWallet, startDate, endDate]);

  // Handle wallet selection
  const handleWalletClick = (wallet: IWalletAccount) => {
    setSelectedWallet(wallet);
  };

  // Filter transactions by invoice search
  const displayedTransactions = transactions.filter((tx) => {
    if (!searchInvoice) return true;
    return (
      tx.InvoiceNumber?.toLowerCase().includes(searchInvoice.toLowerCase()) ??
      false
    );
  });

  const farmerName = 'Jackson'; // example name

  // Add new restriction
  const handleAddRestrictionClick = () => {
    if (!selectedWallet) return;
    reduxToggleSidePanel(
      true,
      {
        panelType: ESidePanelView.ADD_WALLET_RESTRICTION,
        data: {
          walletId: selectedWallet.id,
          // NEW: pass in a callback so that once the user finishes in the side panel,
          // we can show a toast in this component.
          onRestrictionAdded: () => {
            console.log('onRestrictionAdded() fired'); // check the console

            setToastMessage('Restriction added successfully!');
          },
        },
      },
      false,
    );
  };

  // Edit existing restriction
  const handleEditRestrictionClick = (item: IRestriction) => {
    if (!selectedWallet) return;
    reduxToggleSidePanel(
      true,
      {
        panelType: ESidePanelView.EDIT_WALLET_RESTRICTION,
        data: {walletId: selectedWallet.id, restriction: item},
      },
      false,
    );
  };

  // Splits out the numeric portion after "KHULA-" up to the next dash
  // E.g. "94216 KHULA-1339--1" => we want "1339"
  function parseInvoiceIdFromReference(refString: string) {
    if (!refString) return null;
    const match = refString.match(/KHULA-(\d+)/);
    if (!match) return null; // no match
    return match[1]; // e.g. "1339"
  }

  // If user clicks the arrow => open invoice modal
  const handleTransactionClick = (tx: IStatementTransaction) => {
    const reference = tx.Reference ?? '';
    const invoicePart = parseInvoiceIdFromReference(reference);
    if (!invoicePart) {
      alert(`No valid KHULA-### pattern found in Reference: ${reference}`);
      return;
    }

    const invoiceId = parseInt(invoicePart, 10);
    if (isNaN(invoiceId)) {
      alert(`Parsed invoice ID is not numeric: ${invoicePart}`);
      return;
    }

    // open modal
    setShowInvoiceModal(true);
    setLoadingInvoiceData(true);
    setInvoiceDetails(null);
    setLoadingDocs(true);
    setInvoiceDocs([]);

    // A) main invoice data
    apiGetDepotOrder(invoiceId)
      .then((invoiceData) => {
        console.log('Fetched invoice data:', invoiceData);
        setInvoiceDetails(invoiceData);
      })
      .catch((err) => {
        console.error('Error fetching invoice data:', err);
        alert('Error fetching invoice data. See console for details.');
      })
      .finally(() => setLoadingInvoiceData(false));

    // B) supporting docs
    apiGetInvoiceSupportingDocuments(invoiceId)
      .then((docs) => {
        console.log('Fetched invoice docs:', docs);
        setInvoiceDocs(docs);
      })
      .catch((err) => {
        console.error('Error fetching invoice docs:', err);
      })
      .finally(() => setLoadingDocs(false));
  };

  // open PDF in new tab
  const handleViewPdf = (pdfUrl: string) => {
    if (!pdfUrl) return;
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="wallet-screen-container">
      {/* Breadcrumb */}
      <div className="breadcrumb-row">
        <Link to="/customers">Farmers</Link> /{' '}
        <Link to={`/customers/dashboard/${customerUserId}`}>{farmerName}</Link>{' '}
        / <span>Wallets</span>
      </div>

      {/* Top row */}
      <div className="top-row">
        {/* Left: wallets */}
        <div className="wallets-list-card">
          <h3>Wallets</h3>
          <div className="wallets-list">
            {wallets.map((w) => (
              <div
                key={w.id}
                className={`wallet-list-item ${
                  selectedWallet?.id === w.id ? 'selected' : ''
                }`}
                onClick={() => handleWalletClick(w)}
              >
                <div className="wallet-title">{w.name}</div>
                <div className="wallet-subtitle">
                  Balance: R{w.balance ? w.balance.toLocaleString() : '0'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: restrictions */}
        <div className="wallet-right-panel">
          <h4>Category Restrictions</h4>
          {!loadingRestrictions && restrictions.length === 0 && (
            <p>No restrictions found for this wallet.</p>
          )}
          <div className="category-list">
            {restrictions.map((item) => (
              <div className="category-block" key={item.id}>
                <FontAwesomeIcon icon={faEdit} className="category-icon" />
                <div className="category-name">{item.subCategory.name}</div>
                <div className="category-amount">
                  R{(item.restictionAmount ?? 0).toLocaleString()}
                </div>
                <button
                  className="edit-button"
                  onClick={() => handleEditRestrictionClick(item)}
                >
                  <FontAwesomeIcon icon={faEdit} /> Edit
                </button>
              </div>
            ))}

            <div
              className="category-block add-new"
              onClick={handleAddRestrictionClick}
            >
              <FontAwesomeIcon icon={faPlus} className="category-icon" />
              <div className="category-name">Add new</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row: transaction history */}
      <div className="transaction-history-card">
        <div className="transaction-history-header">
          <h3>Transaction History</h3>
          <div className="search-row">
            <div className="search-paper">
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by invoice #"
                value={searchInvoice}
                onChange={(e) => setSearchInvoice(e.target.value)}
              />
            </div>
            <div className="actions-right">
              <input
                type="date"
                className="date-filter"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <input
                type="date"
                className="date-filter"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {loadingStatement ? (
          <p>Loading statement...</p>
        ) : (
          <div style={{margin: '0 0 12px 0'}}>
            <p>
              <strong>Opening Balance:</strong> R
              {openingBalance.toLocaleString()} &nbsp;&nbsp;
              <strong>Closing Balance:</strong> R
              {closingBalance.toLocaleString()}
            </p>
          </div>
        )}

        <table className="transactions-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Reference</th>
              <th>Description</th>
              <th>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {!loadingStatement && displayedTransactions.length === 0 && (
              <tr>
                <td colSpan={5}>No transactions found.</td>
              </tr>
            )}
            {displayedTransactions.map((tx, idx) => (
              <tr key={idx}>
                <td>{tx.TransactionDate}</td>
                <td>{tx.Reference || '---'}</td>
                <td>{tx.Description || '---'}</td>
                <td>R{tx.Amount.toFixed(2)}</td>
                <td>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="action-icon"
                    onClick={() => handleTransactionClick(tx)}
                    style={{cursor: 'pointer'}}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice Details Modal */}
      <Dialog
        open={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
        aria-labelledby="invoice-dialog-title"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle id="invoice-dialog-title" style={{fontWeight: 600}}>
          Invoice Details
        </DialogTitle>

        <DialogContent>
          {loadingInvoiceData ? (
            <div style={{textAlign: 'center', padding: '20px'}}>
              <CircularProgress />
            </div>
          ) : invoiceDetails ? (
            <>
              <div className="invoice-details-container">
                <Paper elevation={0} className="invoice-section">
                  <Typography variant="subtitle1" className="section-title">
                    Order Summary
                  </Typography>
                  <div className="section-row">
                    <div className="label">Invoice #:</div>
                    <div className="value">{invoiceDetails.invoiceNumber}</div>
                  </div>
                  <div className="section-row">
                    <div className="label">Date:</div>
                    <div className="value">
                      {new Date(
                        parseInt(invoiceDetails.insertedDate, 10),
                      ).toLocaleString()}
                    </div>
                  </div>
                  <div className="section-row">
                    <div className="label">Total:</div>
                    <div className="value">
                      R{invoiceDetails.total?.toLocaleString() ?? '0.00'}
                    </div>
                  </div>
                  <div className="section-row">
                    <div className="label">Logistics Cost:</div>
                    <div className="value">
                      R
                      {invoiceDetails.logisticsCost?.toLocaleString() ?? '0.00'}
                    </div>
                  </div>
                </Paper>

                <Divider style={{margin: '16px 0'}} />

                <Paper elevation={0} className="invoice-section">
                  <Typography variant="subtitle1" className="section-title">
                    Product(s)
                  </Typography>
                  {invoiceDetails.orders && invoiceDetails.orders.length > 0 ? (
                    invoiceDetails.orders.map((order: any, idx: number) => (
                      <div key={idx} className="product-block">
                        <div className="product-name">{order.product.name}</div>
                        <div className="product-subtitle">
                          Quantity: {order.quantity} x R{order.price}
                        </div>
                        <div className="product-subtitle">
                          Ingredient: {order.product.activeIngredient}
                        </div>
                      </div>
                    ))
                  ) : (
                    <Typography variant="body2">
                      No products found on this invoice.
                    </Typography>
                  )}
                </Paper>

                <Divider style={{margin: '16px 0'}} />

                <Paper elevation={0} className="invoice-section">
                  <Typography variant="subtitle1" className="section-title">
                    Farmer
                  </Typography>
                  <div className="section-row">
                    <div className="label">Name:</div>
                    <div className="value">
                      {invoiceDetails.farmer?.name}{' '}
                      {invoiceDetails.farmer?.surname}
                    </div>
                  </div>
                  <div className="section-row">
                    <div className="label">Email:</div>
                    <div className="value">{invoiceDetails.farmer?.email}</div>
                  </div>
                  <div className="section-row">
                    <div className="label">Phone:</div>
                    <div className="value">{invoiceDetails.farmer?.phone}</div>
                  </div>
                  <div className="section-row">
                    <div className="label">Farm Size:</div>
                    <div className="value">
                      {invoiceDetails.farmer?.farm?.sizeHectares} ha
                    </div>
                  </div>
                </Paper>

                <Divider style={{margin: '16px 0'}} />

                <Paper elevation={0} className="invoice-section">
                  <Typography variant="subtitle1" className="section-title">
                    Status
                  </Typography>
                  <div className="section-row">
                    <div className="label">Current:</div>
                    <div className="value">
                      {invoiceDetails.currOrderStatus?.description ?? 'N/A'}
                    </div>
                  </div>
                </Paper>
              </div>

              <Divider style={{margin: '16px 0'}} />

              <Paper elevation={0} className="invoice-section">
                <Typography variant="subtitle1" className="section-title">
                  Supporting Documents
                </Typography>

                {loadingDocs && (
                  <div style={{margin: '8px 0'}}>
                    <CircularProgress size={20} />
                    <span style={{marginLeft: 8}}>Loading documents...</span>
                  </div>
                )}

                {!loadingDocs && invoiceDocs.length === 0 && (
                  <Typography variant="body2">
                    No supporting documents found.
                  </Typography>
                )}
                {!loadingDocs && invoiceDocs.length > 0 && (
                  <>
                    {invoiceDocs.map((doc) => (
                      <div key={doc.id} className="document-item">
                        <div className="doc-title">{doc.title}</div>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleViewPdf(doc.url)}
                          style={{marginLeft: 'auto'}}
                        >
                          View
                        </Button>
                      </div>
                    ))}
                  </>
                )}
              </Paper>
            </>
          ) : (
            <Typography variant="body2">No invoice data loaded.</Typography>
          )}
        </DialogContent>

        <DialogActions>
          {invoiceDetails?.documentUrl && (
            <Button
              onClick={() => handleViewPdf(invoiceDetails.documentUrl)}
              color="primary"
              variant="outlined"
            >
              View PDF Invoice
            </Button>
          )}
          <Button
            onClick={() => setShowInvoiceModal(false)}
            color="primary"
            variant="contained"
            style={{fontWeight: 600}}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/*
        NEW: Snackbar for success toast.
        - anchorOrigin puts it at bottom-right
        - autoHideDuration means it disappears after 3 seconds
      */}
      <Snackbar
        open={!!toastMessage}
        onClose={() => setToastMessage('')}
        autoHideDuration={10000}
        message={toastMessage}
        anchorOrigin={{vertical: 'top', horizontal: 'center'}} // or 'bottom'
      />
    </div>
  );
}

export default WalletScreen;
