/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { Box } from "@mui/material";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { FilterMatchMode } from "primereact/api";

const formatNumber = (value) => {
  return value != null ? Number(value).toFixed(2) : "0.00";
};

function CashTable({ cashData }) {
  const [filters, setFilters] = useState({
    resaId: { value: null, matchMode: FilterMatchMode.CONTAINS },
    serviceId: { value: null, matchMode: FilterMatchMode.CONTAINS },
    serviceType: { value: null, matchMode: FilterMatchMode.EQUALS },
    invoiceIdentifier: { value: null, matchMode: FilterMatchMode.CONTAINS },
    name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    currency: { value: null, matchMode: FilterMatchMode.EQUALS },
  });

  const [serviceTypeOptions, setServiceTypeOptions] = useState([]);
  const [currencyOptions, setCurrencyOptions] = useState([]);

  useEffect(() => {
    const uniqueServiceTypes = [
      ...new Set(cashData.map((item) => item.serviceType)),
    ];
    const uniqueCurrencies = [
      ...new Set(cashData.map((item) => item.currency)),
    ];

    setServiceTypeOptions(
      uniqueServiceTypes.map((type) => ({ label: type, value: type }))
    );
    setCurrencyOptions(
      uniqueCurrencies.map((cur) => ({ label: cur, value: cur }))
    );
  }, [cashData]);

  const serviceTypeFilterTemplate = (options) => (
    <Dropdown
      value={options.value}
      options={serviceTypeOptions}
      onChange={(e) => options.filterApplyCallback(e.value)}
      placeholder="Select Type"
      showClear
      className="p-column-filter"
    />
  );

  const currencyFilterTemplate = (options) => (
    <Dropdown
      value={options.value}
      options={currencyOptions}
      onChange={(e) => options.filterApplyCallback(e.value)}
      placeholder="Select Currency"
      showClear
      className="p-column-filter"
    />
  );

  return (
    <Box>
      <DataTable
        value={cashData}
        paginator
        rows={11}
        scrollable
        filterDisplay="row"
        showGridlines
        filters={filters}
        onFilter={(e) => setFilters(e.filters)}
      >
        <Column
          field="resaId"
          header="Resa ID"
          filter
          filterPlaceholder="Search Resa ID"
          showFilterMenu={false}
        />
        <Column
          field="serviceId"
          header="Service ID"
          filter
          filterPlaceholder="Search Service ID"
          showFilterMenu={false}
        />
        <Column
          field="serviceType"
          header="Service Type"
          filter
          showFilterMenu={false}
          filterElement={serviceTypeFilterTemplate}
        />
        <Column
          field="invoiceIdentifier"
          header="Invoice No"
          filter
          filterPlaceholder="Search Invoice"
          showFilterMenu={false}
        />
        <Column
          field="name"
          header="Resa Holder"
          filter
          filterPlaceholder="Search Name"
          showFilterMenu={false}
        />
        <Column
          field="totalVatAmount"
          header="VAT Amount"
          body={(rowData) => formatNumber(rowData.totalVatAmount)}
          bodyClassName="right"
        />
        <Column
          field="totalAmtWoVatCur"
          header="Amount w/o VAT"
          body={(rowData) => formatNumber(rowData.totalAmtWoVatCur)}
          bodyClassName="right"
        />
        <Column
          field="totalAmtPaid"
          header="Total Paid"
          body={(rowData) => formatNumber(rowData.totalAmtPaid)}
          bodyClassName="right"
        />
        <Column
          field="currency"
          header="Currency"
          filter
          showFilterMenu={false}
          filterElement={currencyFilterTemplate}
        />
      </DataTable>
    </Box>
  );
}

export default CashTable;
