/**
 * BrokerSuite domain types (JSDoc) — retail charter brokerage OS
 */

/**
 * @typedef {'new_retail_request'|'customer_revision'|'customer_question'|'operator_rfq'|'operator_quote'|'revised_operator_quote'|'operator_decline'|'operator_confirmation'|'contract'|'invoice'|'payment'|'passenger_info'|'fbo_info'|'catering'|'ground_transport'|'schedule_change'|'cancellation'|'internal'|'unrelated'} MessageClassification
 */

/**
 * @typedef {'private'|'trip_shared'|'team_shared'|'company_shared'|'metadata_only'|'restricted'} MessageVisibility
 */

/**
 * @typedef {'draft'|'open'|'sourcing'|'proposal_sent'|'contracting'|'booked'|'completed'|'cancelled'|'lost'} TripStatus
 */

/**
 * @typedef {'new'|'contacted'|'qualifying'|'sourcing'|'proposal'|'negotiation'|'won'|'lost'} PipelineStage
 */

/**
 * @typedef {'review'|'reply'|'approve'|'pay'|'merge'|'reassign'|'begin_sourcing'|'none'} RequiredAction
 */

/**
 * @typedef {Object} AirportRef
 * @property {string} rawValue
 * @property {string|null} resolvedAirport
 * @property {number} [confidence]
 */

/**
 * @typedef {Object} TimeWindow
 * @property {string|null} start
 * @property {string|null} end
 * @property {'exact'|'estimated'|'flexible'|'unknown'} precision
 */

/**
 * @typedef {Object} Contact
 * @property {string} id
 * @property {string} accountId
 * @property {string} name
 * @property {string} email
 * @property {string|null} phone
 * @property {string} role
 * @property {boolean} isPrimary
 */

/**
 * @typedef {Object} CustomerAccount
 * @property {string} id
 * @property {string} name
 * @property {string|null} company
 * @property {string|null} domain
 * @property {string} ownerBrokerId
 * @property {'standard'|'vip'|'corporate'} tier
 * @property {number} annualSpend
 * @property {string[]} aliases
 */

/**
 * @typedef {Object} Broker
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} team
 * @property {string[]} specialties
 * @property {boolean} onCall
 */

/**
 * @typedef {Object} TripLeg
 * @property {string} id
 * @property {AirportRef} origin
 * @property {AirportRef} destination
 * @property {string|null} departureDate
 * @property {TimeWindow} departureWindow
 * @property {number|null} passengerCount
 */

/**
 * @typedef {Object} Trip
 * @property {string} id
 * @property {string} displayId
 * @property {TripStatus} status
 * @property {PipelineStage} pipelineStage
 * @property {string} accountId
 * @property {string|null} requestingContactId
 * @property {string|null} primaryTravelerId
 * @property {string|null} travelArrangerId
 * @property {string|null} billingContactId
 * @property {string} assignedBrokerId
 * @property {string|null} relationshipOwnerId
 * @property {TripLeg[]} legs
 * @property {boolean} returnRequired
 * @property {string|null} source
 * @property {string|null} sourceMessageId
 * @property {boolean} needsApproval
 * @property {string[]} missingFields
 * @property {number} confidence
 * @property {string} createdAt
 * @property {string} updatedAt
 * @property {string|null} notes
 */

/**
 * @typedef {Object} QuoteField
 * @property {*} value
 * @property {number} confidence
 * @property {string|null} sourceSnippet
 * @property {boolean} needsReview
 */

/**
 * @typedef {Object} QuoteVersion
 * @property {string} id
 * @property {number} version
 * @property {string} receivedAt
 * @property {string|null} reason
 * @property {Object.<string, QuoteField>} fields
 * @property {number} operatorCost
 * @property {string|null} expiresAt
 */

/**
 * @typedef {Object} SupplierQuote
 * @property {string} id
 * @property {string} tripId
 * @property {string} supplierId
 * @property {string} supplierName
 * @property {string} aircraftType
 * @property {string|null} tailNumber
 * @property {QuoteVersion[]} versions
 * @property {string} messageId
 * @property {boolean} recommendToCustomer
 */

/**
 * @typedef {Object} Message
 * @property {string} id
 * @property {string} mailbox
 * @property {string} fromName
 * @property {string} fromEmail
 * @property {string} subject
 * @property {string} preview
 * @property {string} body
 * @property {string} receivedAt
 * @property {MessageClassification} classification
 * @property {number} classificationConfidence
 * @property {string|null} tripId
 * @property {string|null} accountId
 * @property {string|null} supplierId
 * @property {string|null} quoteId
 * @property {string|null} brokerId
 * @property {number} urgency
 * @property {RequiredAction} requiredAction
 * @property {MessageVisibility} visibility
 * @property {string} aiSummary
 * @property {string|null} draftReply
 * @property {string[]} attachments
 * @property {string[]} complianceWarnings
 * @property {Object|null} extractedPayload
 * @property {boolean} read
 */

/**
 * @typedef {Object} DuplicateWarning
 * @property {string} existingTripId
 * @property {string} existingBrokerName
 * @property {number} minutesAgo
 * @property {string} reason
 */

export {};
