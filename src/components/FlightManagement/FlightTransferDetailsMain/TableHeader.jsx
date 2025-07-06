/* eslint-disable react/prop-types */
// TableHeader.jsx - Compact table header with sorting and filtering
import {
  TableHead,
  TableRow,
  TableCell,
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClearIcon from "@mui/icons-material/Clear";

export const TableHeader = ({
  requestSort,
  filters,
  handleFilterChange,
  showFilters,
  toggleFilters,
  getSortIcon,
  tableHeaderColor,
}) => {
  // Define columns configuration - only specific columns allow sorting
  const columns = [
    { id: "resaId", label: "Reservation ID", sortable: true },
    { id: "date", label: "Date", sortable: false }, // Date not sortable
    { id: "transferTime", label: "Time", sortable: true },
    { id: "transferType", label: "Type", sortable: true },
    { id: "flight_number", label: "Flight Number", sortable: true },
  ];

  return (
    <TableHead
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        backgroundColor: tableHeaderColor || "#1976d2",
      }}
    >
      <TableRow
        sx={{
          backgroundColor: tableHeaderColor || "#1976d2",
          height: showFilters ? "72px" : "48px", // Reduced from 56px to 48px
          "& .MuiTableCell-head": {
            backgroundColor: tableHeaderColor || "#1976d2",
            borderBottom: "1px solid rgba(255, 255, 255, 0.2)", // Reduced border thickness
            position: "sticky",
            top: 0,
            zIndex: 10,
          },
        }}
      >
        {columns.map((column) => (
          <TableCell
            key={column.id}
            sx={{
              fontWeight: "bold",
              color: "white",
              backgroundColor: tableHeaderColor || "#1976d2",
              padding: "8px 6px", // Reduced from 16px 8px
              minHeight: showFilters ? "72px" : "48px", // Reduced heights
              position: "sticky",
              top: 0,
              zIndex: 10,
              borderBottom: "1px solid rgba(255, 255, 255, 0.2)",
              fontSize: "0.8rem", // Smaller font size
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: tableHeaderColor || "#1976d2",
                zIndex: -1,
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                minHeight: showFilters ? "56px" : "32px", // Reduced heights
                gap: 0.5,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  cursor: column.sortable ? "pointer" : "default",
                  "&:hover": column.sortable ? { opacity: 0.8 } : {},
                  flex: 1,
                }}
                onClick={() => column.sortable && requestSort(column.id)}
              >
                <Box
                  sx={{
                    fontSize: "0.8rem", // Smaller text
                    lineHeight: 1.2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {column.label}
                </Box>
                {column.sortable && getSortIcon(column.id) === "up" ? (
                  <ArrowUpwardIcon sx={{ fontSize: "16px", ml: 0.5 }} />
                ) : column.sortable && getSortIcon(column.id) === "down" ? (
                  <ArrowDownwardIcon sx={{ fontSize: "16px", ml: 0.5 }} />
                ) : null}
              </Box>

              {showFilters && (
                <TextField
                  variant="standard"
                  size="small"
                  placeholder="Filter"
                  value={filters?.[column.id] || ""}
                  onChange={(e) =>
                    handleFilterChange?.(column.id, e.target.value)
                  }
                  InputProps={{
                    disableUnderline: true,
                    style: {
                      color: "white",
                      fontSize: "0.75rem", // Smaller font
                      backgroundColor: "rgba(255, 255, 255, 0.1)",
                      borderRadius: "3px", // Smaller border radius
                      padding: "2px 4px",
                      height: "24px", // Fixed height
                    },
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon
                          sx={{
                            color: "rgba(255,255,255,0.7)",
                            fontSize: "14px",
                          }}
                        />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    width: "70px", // Reduced from 80px
                    ml: 0.5,
                    "& input": {
                      color: "white",
                      padding: "2px 4px",
                      height: "20px",
                      "&::placeholder": {
                        color: "rgba(255,255,255,0.7)",
                        opacity: 1,
                        fontSize: "0.7rem",
                      },
                    },
                  }}
                />
              )}
            </Box>
          </TableCell>
        ))}

        {/* Filter toggle column */}
        <TableCell
          sx={{
            width: "50px", // Reduced from 60px
            textAlign: "center",
            color: "white",
            backgroundColor: tableHeaderColor || "#1976d2",
            position: "sticky",
            top: 0,
            zIndex: 10,
            borderBottom: "1px solid rgba(255, 255, 255, 0.2)",
            padding: "4px", // Reduced padding
          }}
        >
          <Tooltip title={showFilters ? "Hide Filters" : "Show Filters"}>
            <IconButton
              onClick={toggleFilters}
              size="small"
              sx={{
                color: "white",
                bgcolor: showFilters
                  ? "rgba(255, 255, 255, 0.2)"
                  : "transparent",
                "&:hover": { bgcolor: "rgba(255, 255, 255, 0.3)" },
                padding: "4px", // Reduced padding
                width: "28px",
                height: "28px",
              }}
            >
              {showFilters ? (
                <ClearIcon sx={{ fontSize: "16px" }} />
              ) : (
                <FilterListIcon sx={{ fontSize: "16px" }} />
              )}
            </IconButton>
          </Tooltip>
        </TableCell>
      </TableRow>
    </TableHead>
  );
};
