/* eslint-disable react/prop-types */
import { useState } from 'react';

import { Dialog } from 'primereact/dialog';
import { Steps } from 'primereact/steps';
import { Box, Button } from '@mui/material';

import CreateRoomType from './CreateRoomType';
import CreateRoomDetail from '../RoomDetail/CreateRoomDetail';
import CreateRoomTariffGeneralInfo from '../RoomTariffGeneralInfo/CreateRoomTariffGeneralInfo';

import { colors } from '../../../../Const';

export default function RoomTypeStepper({ 
  open, 
  handleClose, 
  currentHotelId, 
  fetchRoomTypes, 
  showToast, 
  toast, 
  onSubmit,
  preloadedRoomTypeFormData = null,
  preloadedRoomDetailFormData = null
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [roomType, setRoomType] = useState(null);
  const [roomDetail, setRoomDetail] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  
  // Get room name for header display
  const getRoomTypeName = () => {
    if (roomType) {
      return roomType.room_name || roomType.RoomTypeName || roomType.name || "Unknown Room";
    }
    return null;
  };

  // Get room type ID for header display
  const getRoomTypeId = () => {
    if (roomType) {
      return roomType.id_roomtype || roomType.RoomTypeId || '';
    }
    return '';
  };

  // Generate dynamic header based on current step and room data
  const renderHeader = () => {
    const roomName = getRoomTypeName();
    const roomTypeId = getRoomTypeId();
    
    let headerText;
    switch (activeIndex) {
      case 0:
        headerText = "Create Room Type with Details";
        break;
      case 1:
        headerText = "Create Room Detail";
        break;
      case 2:
        headerText = "Create Tariff Info";
        break;
      default:
        headerText = "Create Room Type with Details";
    }

    return (
      <span>
        {headerText}
        {(roomTypeId || roomName) && (
          <span style={{ color: colors.unable || '#666', fontSize: "16px", marginLeft: '10px' }}>
            {roomTypeId && `[${roomTypeId}]`}
            {roomName && ` ${roomName}`}
          </span>
        )}
      </span>
    );
  };
  

  
  // When closing, reset state
  const handleOnClose = () => {
    if (handleClose) {
      setRoomType(null);
      setRoomDetail(null);
      setActiveIndex(0);
      setIsComplete(false);
      handleClose();
    }
  };

  // When a step is completed
  const handleStepComplete = () => {
    if (activeIndex === 2) {
      // All steps complete
      setIsComplete(true);
      if (onSubmit) {
        onSubmit(roomType, roomDetail);
      }
      setTimeout(() => {
        handleOnClose();
      }, 1000);
    } else {
      // Move to next step
      setActiveIndex(prev => prev + 1);
    }
  };

  // Define steps for the stepper
  const steps = [
    { label: 'Room Type' },
    { label: 'Room Detail' },
    { label: 'Tariff General Info' }
  ];

  // Footer buttons
  const renderFooter = () => {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 2 }}>
        {activeIndex > 0 && !isComplete ? (
          <Button
            onClick={() => setActiveIndex(prev => prev - 1)}
            variant="outlined"
          >
            Back
          </Button>
        ) : (
          <Box /> // Empty box to maintain space-between layout
        )}
        {isComplete && (
          <Button
            onClick={handleOnClose}
            variant="contained"
            sx={{ backgroundColor: colors.success }}
          >
            Done
          </Button>
        )}
      </Box>
    );
  };

  // Render the current step content
  const renderStepContent = () => {
    switch (activeIndex) {
      case 0:
        return (
          <CreateRoomType 
            hotelId={currentHotelId}
            setRoomType={setRoomType}
            fetchRoomTypes={fetchRoomTypes}
            showToast={showToast}
            toast={toast}
            onNext={handleStepComplete}
            preloadedFormData={preloadedRoomTypeFormData}
          />
        );
      case 1:
        return (
          <CreateRoomDetail
            roomType={roomType}
            setRoomDetail={(detail) => {
              // Handle the API response structure - unwrap the roomdetail property if needed
              if (detail && detail.roomdetail) {
                setRoomDetail(detail.roomdetail);
              } else {
                setRoomDetail(detail);
              }
            }}
            showToast={showToast}
            toast={toast}
            onNext={handleStepComplete}
            stepperMode={true}
            preloadedFormData={preloadedRoomDetailFormData}
            roomTypeName={getRoomTypeName()}
          />
        );
      case 2:
        return (
          <CreateRoomTariffGeneralInfo
            roomDetail={roomDetail}
            showToast={showToast}
            toast={toast}
            onFinish={handleStepComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Dialog
      header={renderHeader()}
      visible={open}
      onHide={handleOnClose}
      footer={renderFooter()}
      style={{ width: '80vw' }}
      breakpoints={{ '960px': '90vw', '640px': '95vw' }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 3, p: 2 }}>
        <Steps
          model={steps}
          activeIndex={activeIndex}
          readOnly={true} /* Set readOnly to true to prevent clicking on steps */
        />
        <Box sx={{ minHeight: '50vh', marginTop: 2 }}>
          {renderStepContent()}
        </Box>
      </Box>
    </Dialog>
  );
}