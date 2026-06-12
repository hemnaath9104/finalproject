// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MedicalRecordV2 {
    address public owner;

    struct Record {
        string ipfsHash;
        address addedBy;
        uint256 timestamp;
    }

    mapping(address => bool) public authorizedHospitals;
    mapping(bytes32 => Record[]) private patientRecords;

    event HospitalAuthorized(address indexed hospital, uint256 timestamp);
    event RecordAdded(bytes32 indexed patientIdHash, string ipfsHash, address indexed hospital, uint256 timestamp);
    event RecordAccessed(bytes32 indexed patientIdHash, address indexed accessor, string role, uint256 timestamp);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only Owner");
        _;
    }

    modifier onlyAuthorizedHospital() {
        require(authorizedHospitals[msg.sender], "Not an Authorized Hospital");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function authorizeHospital(address _hospital) external onlyOwner {
        authorizedHospitals[_hospital] = true;
        emit HospitalAuthorized(_hospital, block.timestamp);
    }

    function addPatientRecord(bytes32 _patientIdHash, string memory _ipfsHash) external onlyAuthorizedHospital {
        patientRecords[_patientIdHash].push(Record({
            ipfsHash: _ipfsHash,
            addedBy: msg.sender,
            timestamp: block.timestamp
        }));
        emit RecordAdded(_patientIdHash, _ipfsHash, msg.sender, block.timestamp);
    }

    function accessRecords(bytes32 _patientIdHash, string memory _viewerRole) external returns (Record[] memory) {
        require(patientRecords[_patientIdHash].length > 0, "No records found");
        emit RecordAccessed(_patientIdHash, msg.sender, _viewerRole, block.timestamp);
        return patientRecords[_patientIdHash];
    }
}