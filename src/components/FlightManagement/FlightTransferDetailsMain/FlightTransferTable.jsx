/* eslint-disable react/prop-types */
// FlightTransferTable.jsx - Scrollable table with header and body
import { Paper, Table, TableContainer, TableBody, Box } from "@mui/material";
import { TableHeader } from "./TableHeader";
import { TableRows } from "./TableRows";
import { tableHeaderColor } from "./utils";

export const FlightTransferTable = ({
  filteredData,
  sortConfig,
  requestSort,
  filters,
  handleFilterChange,
  showFilters,
  toggleFilters,
  formatDisplayDate,
  searchTerm,
}) => {
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return null;
    }
    return sortConfig.direction === "ascending" ? "up" : "down";
  };

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <TableContainer
        component={Paper}
        sx={{
          flex: 1,
          boxShadow: "0px 3px 6px rgba(0, 0, 0, 0.1)",
          borderRadius: 2,
          overflow: "auto", // Enable scrolling
          maxHeight: "100%", // Ensure it doesn't exceed container height
          "&::-webkit-scrollbar": {
            width: "8px",
            height: "8px",
          },
          "&::-webkit-scrollbar-track": {
            background: "#f1f1f1",
            borderRadius: "4px",
          },
          "&::-webkit-scrollbar-thumb": {
            background: "#c1c1c1",
            borderRadius: "4px",
            "&:hover": {
              background: "#a8a8a8",
            },
          },
        }}
      >
        <Table stickyHeader>
          {" "}
          {/* Make header sticky while scrolling */}
          <TableHeader
            sortConfig={sortConfig}
            requestSort={requestSort}
            filters={filters}
            handleFilterChange={handleFilterChange}
            showFilters={showFilters}
            toggleFilters={toggleFilters}
            getSortIcon={getSortIcon}
            tableHeaderColor={tableHeaderColor}
          />
          <TableBody>
            <TableRows
              filteredData={filteredData}
              formatDisplayDate={formatDisplayDate}
              searchTerm={searchTerm}
            />
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
