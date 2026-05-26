const realMongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let useMock = false;

// Path to the persistent JSON database file
const DB_PATH = path.join(__dirname, '..', 'tickets.json');

// Ensure database directory exists and helper functions for read/write
const readTickets = () => {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf8');
      return JSON.parse(data || '[]');
    }
  } catch (err) {
    console.error('Error reading mock database:', err);
  }
  return [];
};

const writeTickets = (tickets) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(tickets, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing to mock database:', err);
  }
};

const generateId = () => {
  // Return standard 24-character hex string similar to MongoDB ObjectId
  return Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
};

// ----------------------------------------------------
// Mock Mongoose Classes
// ----------------------------------------------------

class MockSchema {
  constructor(definition, options) {
    this.definition = definition;
    this.options = options || {};
    this.virtuals = {};
    this.methods = {};
    this.statics = {};
    this.toJSON = this.options.toJSON || {};
    this.toObject = this.options.toObject || {};
  }

  virtual(name) {
    this.virtuals[name] = this.virtuals[name] || {};
    const self = this;
    return {
      get(fn) {
        self.virtuals[name].get = fn;
        return this;
      },
      set(fn) {
        self.virtuals[name].set = fn;
        return this;
      }
    };
  }

  set(key, value) {
    this[key] = value;
  }
}

class MockDocument {
  constructor(data, schema) {
    this._schema = schema;
    
    // Default values and inputs
    this._id = data._id || generateId();
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
    this.updatedAt = data.updatedAt ? new Date(data.updatedAt) : new Date();
    
    // Copy only direct fields
    Object.keys(data).forEach(key => {
      if (key !== '_id' && key !== 'createdAt' && key !== 'updatedAt') {
        this[key] = data[key];
      }
    });

    // Handle Schema Virtuals dynamically
    if (schema && schema.virtuals) {
      Object.entries(schema.virtuals).forEach(([name, virtual]) => {
        // In real Mongoose, the getter function is in the getters array. 
        // In our mock schema, it is stored directly on .get.
        const getterFn = (virtual.getters && virtual.getters[0]) || (typeof virtual.get === 'function' && !virtual.getters ? virtual.get : null);
        
        if (getterFn) {
          Object.defineProperty(this, name, {
            get: getterFn.bind(this),
            enumerable: false, // Set to false so it is non-enumerable (standard for getters)
            configurable: true
          });
        }
      });
    }
  }

  async save() {
    const tickets = readTickets();
    const docData = this.toObject();

    const index = tickets.findIndex(t => t._id === this._id);
    if (index !== -1) {
      this.updatedAt = new Date();
      docData.updatedAt = this.updatedAt;
      tickets[index] = docData;
    } else {
      tickets.push(docData);
    }

    writeTickets(tickets);
    return this;
  }

  toObject() {
    const obj = {
      _id: this._id,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
    
    // Extract non-private and direct properties (ignoring schema and functions)
    Object.keys(this).forEach(key => {
      if (!key.startsWith('_') && typeof this[key] !== 'function') {
        obj[key] = this[key];
      }
    });

    return obj;
  }

  toJSON() {
    const obj = this.toObject();
    
    // Resolve toJSON options from either MockSchema or real Mongoose Schema options
    const toJSONOpts = (this._schema && (this._schema.options?.toJSON || this._schema.toJSON)) || {};
    const virtualsList = this._schema?.virtuals || {};
    
    // Handle options: include virtuals
    if (toJSONOpts.virtuals) {
      Object.keys(virtualsList).forEach(name => {
        // Skip Mongoose's internal 'id' virtual to avoid calling its raw internal getter
        if (name === 'id') {
          obj.id = this._id; // Provide a simple string id mapping for the frontend
          return;
        }
        try {
          obj[name] = this[name];
        } catch (err) {
          // Silence potential getter errors for uninitialized custom virtuals
        }
      });
    }

    // Apply custom transforms
    if (typeof toJSONOpts.transform === 'function') {
      return toJSONOpts.transform(this, obj);
    }

    return obj;
  }
}

class MockModel {
  constructor(data) {
    return new MockDocument(data, this.constructor.schema);
  }

  static find(query = {}) {
    const tickets = readTickets();
    
    // Filter matching criteria
    const filtered = tickets.filter(ticket => {
      for (const [key, value] of Object.entries(query)) {
        if (ticket[key] !== value) return false;
      }
      return true;
    });

    const docs = filtered.map(t => new MockDocument(t, this.schema));

    // Support chainable methods (.sort) and thenable/awaitable
    const queryChain = {
      sort(sortObj) {
        if (sortObj && sortObj.createdAt) {
          const dir = sortObj.createdAt;
          docs.sort((a, b) => {
            const da = new Date(a.createdAt);
            const db = new Date(b.createdAt);
            return dir === -1 ? db - da : da - db;
          });
        }
        return docs;
      },
      then(onFulfilled, onRejected) {
        return Promise.resolve(docs).then(onFulfilled, onRejected);
      }
    };

    return queryChain;
  }

  static async findById(id) {
    const tickets = readTickets();
    const ticket = tickets.find(t => t._id === id);
    if (!ticket) return null;
    return new MockDocument(ticket, this.schema);
  }

  static async findByIdAndDelete(id) {
    const tickets = readTickets();
    const filtered = tickets.filter(t => t._id !== id);
    writeTickets(filtered);
    return { _id: id };
  }
}

// Map registered mock models
const mockModels = {};

// ----------------------------------------------------
// Smart Dynamic Proxy
// ----------------------------------------------------

const mockMongoose = {
  Schema: MockSchema,
  model(name, schema) {
    if (mockModels[name]) return mockModels[name];
    
    class Model extends MockModel {}
    Model.schema = schema;
    mockModels[name] = Model;
    return Model;
  },
  async connect(uri, options) {
    return {
      connection: {
        host: 'Local-JSON-Fallback-DB'
      }
    };
  }
};

// Define the export structure with our helper switches
const mongooseWrapper = {
  Schema: new Proxy(realMongoose.Schema, {
    construct(target, argArray) {
      if (useMock) {
        return new mockMongoose.Schema(...argArray);
      } else {
        return new realMongoose.Schema(...argArray);
      }
    }
  }),
  
  model(name, schema) {
    // Register the schema with BOTH the real mongoose and our mock mongoose immediately.
    // This allows seamless hot-swapping at runtime.
    const realModel = realMongoose.model(name, schema);
    const mockModel = mockMongoose.model(name, schema);

    // Return a Proxy class that implements the Model
    const ModelProxy = function(data) {
      if (useMock) {
        return new mockModel(data);
      } else {
        return new realModel(data);
      }
    };

    // Forward static queries dynamically to the active model
    return new Proxy(ModelProxy, {
      get(target, prop) {
        const activeModel = useMock ? mockModel : realModel;
        const val = activeModel[prop];
        if (typeof val === 'function') {
          return val.bind(activeModel);
        }
        return val;
      }
    });
  },

  async connect(uri, options) {
    if (useMock) {
      return mockMongoose.connect(uri, options);
    }
    // We delegate directly to real mongoose
    return realMongoose.connect(uri, options);
  },

  // Helper APIs for the fallback mechanism
  setUseMock(val) {
    useMock = val;
  },

  isMockActive() {
    return useMock;
  }
};

// Expose other commonly accessed properties on mongoose if needed
module.exports = new Proxy(mongooseWrapper, {
  get(target, prop) {
    if (target[prop] !== undefined) {
      return target[prop];
    }
    // Fall back to real mongoose properties
    return realMongoose[prop];
  }
});
