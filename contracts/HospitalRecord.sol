// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract HospitalRecord {
    
    address public admin; // The Government Address

    struct Patient {
        uint256 id;
        string name;
        string ipfsHash; // Link to medical history file
        address[] accessLog; // Audit Trail: Who viewed this?
    }

    struct Hospital {
        string name;
        bool isRegistered;
    }

    // Mappings to store data
    mapping(uint256 => Patient) public patients;
    mapping(address => Hospital) public hospitals;
    
    // Events to notify your Node.js backend
    event HospitalRegistered(address indexed hospitalAddress, string name);
    event PatientCreated(uint256 indexed patientId, string name);
    event RecordAccessed(uint256 indexed patientId, address indexed hospitalAddress, uint256 timestamp);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only Admin (Government) can perform this action");
        _;
    }

    modifier onlyRegisteredHospital() {
        require(hospitals[msg.sender].isRegistered, "Access Denied: You are not a registered hospital");
        _;
    }

    constructor() {
        admin = msg.sender; // The account that deploys this is the Admin
    }

    // --- FUNCTION 1: GOVERNMENT REGISTERS HOSPITAL ---
    function registerHospital(address _hospitalAddress, string memory _name) public onlyAdmin {
        hospitals[_hospitalAddress] = Hospital(_name, true);
        emit HospitalRegistered(_hospitalAddress, _name);
    }

    // --- FUNCTION 2: HOSPITAL ADDS PATIENT ---
    function addPatient(uint256 _patientId, string memory _name, string memory _ipfsHash) public onlyRegisteredHospital {
        // Create empty array for logs
        address[] memory emptyLog;
        
        // Store patient
        patients[_patientId] = Patient(_patientId, _name, _ipfsHash, emptyLog);
        emit PatientCreated(_patientId, _name);
    }

    // --- FUNCTION 3: VIEW RECORD (The "Audit" Feature) ---
    // Note: We use a transaction (not 'view') because we are modifying the accessLog
    function getPatientRecord(uint256 _patientId) public onlyRegisteredHospital returns (string memory, string memory) {
        
        // 1. Log the access
        patients[_patientId].accessLog.push(msg.sender);
        
        // 2. Emit event for the frontend to update
        emit RecordAccessed(_patientId, msg.sender, block.timestamp);

        // 3. Return the data
        return (patients[_patientId].name, patients[_patientId].ipfsHash);
    }

    // --- FUNCTION 4: CHECK AUDIT LOGS ---
    function getAccessHistory(uint256 _patientId) public view returns (address[] memory) {
        return patients[_patientId].accessLog;
    }
}