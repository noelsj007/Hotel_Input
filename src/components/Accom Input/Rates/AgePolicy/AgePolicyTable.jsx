/* eslint-disable react/prop-types */
import { Box } from "@mui/material";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Paginator } from "primereact/paginator";

export default function AgePolicyTable({ data, rowPerPage, totalRecords, pageNo, setPageNo,
  loading, setLoading }) {

  const onPageChange = (e) => {
    setLoading(true);
    setPageNo(e.page + 1);
  };

  return (
    <Box>
      <DataTable
        value={data}
        loading={loading}
        paginator={false}
        rows={rowPerPage}
        size="small"
        sortMode="multiple"
      >
        <Column
          field="AgePolicyType"
          header="Type"
          style={{ width: "25%" }}
          sortable
        />
        <Column
          header="Adult"
          body={(r) => `${r.AdultAgeFrom}+`}
          style={{ width: "18.75%" }}
          sortable
        />
        <Column
          header="Teen"
          body={(r) => `${r.TeenAgeFrom}-${r.TeenAgeTo}`}
          style={{ width: "18.75%" }}
          sortable
        />
        <Column
          header="Child"
          body={(r) => `${r.ChildAgeFrom}-${r.ChildAgeTo}`}
          style={{ width: "18.75%" }}
          sortable
        />
        <Column
          header="Infant"
          body={(r) => `${r.InfantAgeFrom}-${r.InfantAgeTo}`}
          style={{ width: "18.75%" }}
          sortable
        />
      </DataTable>

      {totalRecords > rowPerPage && (
        <Paginator
          first={(pageNo - 1) * rowPerPage}
          rows={rowPerPage}
          totalRecords={totalRecords}
          onPageChange={onPageChange}
        />
      )}
    </Box>
  );
}