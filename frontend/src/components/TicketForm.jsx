import React, { useState } from 'react';
import { X, Send, AlertCircle } from 'lucide-react';

export const TicketForm = ({ isOpen, onClose, onSubmitTicket }) => {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    customerEmail: '',
    priority: 'low' // Default is low
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear inline error when typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.subject.trim()) {
      tempErrors.subject = 'Subject is required';
    } else if (formData.subject.length > 100) {
      tempErrors.subject = 'Subject cannot exceed 100 characters';
    }

    if (!formData.description.trim()) {
      tempErrors.description = 'Description is required';
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!formData.customerEmail.trim()) {
      tempErrors.customerEmail = 'Customer email is required';
    } else if (!emailRegex.test(formData.customerEmail)) {
      tempErrors.customerEmail = 'Please fill a valid email address';
    }

    if (!formData.priority) {
      tempErrors.priority = 'Priority is required';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    
    if (!validate()) return;

    setSubmitting(true);
    const result = await onSubmitTicket(formData);
    setSubmitting(false);

    if (result.success) {
      // Clear form and close
      setFormData({
        subject: '',
        description: '',
        customerEmail: '',
        priority: 'low'
      });
      onClose();
    } else {
      if (result.errors) {
        // Express-validator validation array mapping
        const inlineErrors = {};
        result.errors.forEach(err => {
          inlineErrors[err.path || err.param] = err.msg;
        });
        setErrors(inlineErrors);
      } else {
        setApiError(result.error || 'Failed to submit ticket. Please try again.');
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <h3 className="modal-title">Create Support Ticket</h3>
          <button onClick={onClose} className="btn-close-modal" aria-label="Close Dialog">
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="modal-body">
          {/* General API error notice */}
          {apiError && (
            <div className="alert-error" style={{ marginBottom: '1.2rem' }}>
              <AlertCircle size={16} />
              <span>{apiError}</span>
            </div>
          )}

          {/* Customer Email */}
          <div className="form-group">
            <label htmlFor="customerEmail" className="form-label">Customer Email Address</label>
            <input 
              type="email"
              id="customerEmail"
              name="customerEmail"
              placeholder="e.g. customer@example.com"
              value={formData.customerEmail}
              onChange={handleChange}
              className="form-input"
              disabled={submitting}
              autoFocus
            />
            {errors.customerEmail && <span className="form-error">{errors.customerEmail}</span>}
          </div>

          {/* Subject */}
          <div className="form-group">
            <label htmlFor="subject" className="form-label">Subject / Short Summary</label>
            <input 
              type="text"
              id="subject"
              name="subject"
              placeholder="e.g. Database connection is failing"
              value={formData.subject}
              onChange={handleChange}
              className="form-input"
              disabled={submitting}
            />
            {errors.subject && <span className="form-error">{errors.subject}</span>}
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="description" className="form-label">Detailed Description</label>
            <textarea 
              id="description"
              name="description"
              placeholder="Provide a detailed breakdown of the issue..."
              value={formData.description}
              onChange={handleChange}
              className="form-textarea"
              disabled={submitting}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          {/* Priority */}
          <div className="form-group">
            <label htmlFor="priority" className="form-label">SLA Severity (Priority)</label>
            <select 
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="form-select"
              disabled={submitting}
            >
              <option value="low">Low (72 Hour Target)</option>
              <option value="medium">Medium (24 Hour Target)</option>
              <option value="high">High (4 Hour Target)</option>
              <option value="urgent">Urgent (1 Hour Target)</option>
            </select>
            {errors.priority && <span className="form-error">{errors.priority}</span>}
          </div>

          {/* Submit Actions */}
          <div className="form-actions">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner"></span> Creating...
                </>
              ) : (
                <>
                  <Send size={14} /> Create Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TicketForm;
