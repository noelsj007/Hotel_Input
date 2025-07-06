import { useState, useEffect } from "react";

import { Box } from "@mui/material";
import { TabView, TabPanel } from "primereact/tabview";

import CashTable from "./CashTable";

function CashPanel({ cashInvoicedData, cashNotInvoicedData }) {
  return (
    <Box sx={{ m: 2 }}>
      <TabView>
        <TabPanel
          header={"To Be Invoiced (" + cashNotInvoicedData.length + ")"}
        >
          <CashTable cashData={cashNotInvoicedData} />
        </TabPanel>
        <TabPanel header={"Invoiced (" + cashInvoicedData.length + ")"}>
          <CashTable cashData={cashInvoicedData} />
        </TabPanel>
      </TabView>
    </Box>
  );
}

export default CashPanel;
