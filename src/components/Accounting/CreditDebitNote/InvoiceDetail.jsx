/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";

import { Box, IconButton } from "@mui/material";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";

import AddIcon from "@mui/icons-material/Add";

import { colors } from "../../../Const";
import AddNote from "./AddNote";

function InvoiceDetail({
  invoices,
  resaId,
  showToast,
  toast,
  hasCreateAccess,
}) {
  const [expandedKeys, setExpandedKeys] = useState({});
  const [noteOnInvoice, setNoteOnInvoice] = useState(null);
  const [openAddNote, setOpenAddNote] = useState(false);

  const treeData = useMemo(() => {
    return invoices.map((invoice) => ({
      key: `invoice-${invoice.InvoiceNo}`,
      data: {
        invoiceNo: invoice.InvoiceNo,
        resaId: invoice.ResaId,
        bookingAgency: invoice.BookingAgency,
        payingAgency: invoice.PayingAgency,
        taxableClaim: invoice.TaxableClaim,
        vatClaim: invoice.VatClaim,
        totalClaim: invoice.TotalClaim,
        currency: invoice.Currency,
        isInvoice: true,
      },
      children: invoice.Services.map((service) => ({
        key: `service-${service.ServiceId}`,
        data: {
          invoiceNo: "",
          bookingAgency: "",
          payingAgency: "",
          taxableClaim: service.TaxableClaim,
          vatClaim: service.VatClaim,
          totalClaim: service.TotalClaim,
          currency: service.CurrencyClaim,
          serviceType: service.ServiceType,
          description: service.Description,
          isInvoice: false,
        },
      })),
    }));
  }, [invoices]);

  const formatCurrency = (value) =>
    value !== null && value !== undefined
      ? parseFloat(value).toFixed(2)
      : "0.00";

  const rightAlign = { textAlign: "right" };

  return (
    <Box>
      <TreeTable
        value={treeData}
        expandedKeys={expandedKeys}
        onToggle={(e) => setExpandedKeys(e.value)}
        tableStyle={{ minWidth: "100%" }}
        showGridlines
        rowClassName={(node) => (expandedKeys[node.key] ? "expanded-row" : "")}
      >
        <Column header="" expander />
        <Column field="invoiceNo" header="Invoice No" />
        <Column field="bookingAgency" header="Booking Agency" />
        <Column field="payingAgency" header="Paying Agency" />
        <Column field="serviceType" header="Service Type" />
        <Column field="description" header="Description" />
        <Column
          field="taxableClaim"
          header="Taxable"
          body={(rowData) => formatCurrency(rowData.data.taxableClaim)}
          style={rightAlign}
        />
        <Column
          field="vatClaim"
          header="VAT"
          body={(rowData) => formatCurrency(rowData.data.vatClaim)}
          style={rightAlign}
        />
        <Column
          field="totalClaim"
          header="Total"
          body={(rowData) => formatCurrency(rowData.data.totalClaim)}
          style={rightAlign}
        />
        <Column field="currency" header="Currency" />
        <Column
          header="Add Credit & Debit Note"
          body={(rowData) =>
            rowData.data.isInvoice ? (
              <IconButton
                sx={{ color: colors.primary }}
                disabled={!hasCreateAccess}
                onClick={() => {
                  setNoteOnInvoice(rowData);
                  setOpenAddNote(true);
                }}
              >
                <AddIcon />
              </IconButton>
            ) : null
          }
        />
      </TreeTable>
      {openAddNote && (
        <AddNote
          invoiceData={noteOnInvoice}
          resaId={resaId}
          open={openAddNote}
          onClose={() => setOpenAddNote(false)}
          showToast={showToast}
          toast={toast}
        />
      )}
    </Box>
  );
}

export default InvoiceDetail;
