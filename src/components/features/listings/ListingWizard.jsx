import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function ListingWizard() {
  //this listing scheme includes all fields needed for a listing
  const mongoose = require("mongoose");
  const listingSchema =  mongoose.Schema({
    title: {
      type: 'string',
      title: 'Title',
      description: 'A short title for your listing',
      minLength: 5,
      maxLength: 100
    },
    description: {
      type: 'string',
      title: 'Description',
      description: 'A detailed description of your listing',
      minLength: 20,
      maxLength: 1000
    },
    make: {
      type: 'string',
      title: 'Make',
      description: 'The make of your car (e.g. Audi, VW, BMW)',
      minLength: 2,
      maxLength: 50
    },
    model: {
      type: 'string',
      title: 'Model',
      description: 'The model of your car (e.g. A4, Focus, Meriva)',
      minLength: 2,
      maxLength: 50
    },
    kilometers: {
      type: 'number',
      title: 'Kilometers Driven',
      description: 'The total kilometers driven by the car',
      minimum: 0,
      maximum: 10000000
    },
    modelyear: {
      type: 'number',
      title: 'Model Year',
      description: 'The year the car model was manufactured',
      minimum: 1886,
      maximum: new Date().getFullYear() 
    },
    transmission: {
      type: 'string',
      title: 'Transmission',
      description: 'The transmission type of your car (e.g. petrol, diesel, electric)',
      enum: ['petrol', 'diesel', 'electric', ' hybrid'],
      default: 'petrol'
    },
    fueltype: {
      type: 'string',
      title: 'Fuel Type',
      description: 'The type of fuel your car uses (e.g. petrol, diesel, electric)',
      enum: ['petrol', 'diesel', 'electric', 'hybrid'],
      default: 'petrol'
    },
    power: {
      type: 'number',
      title: 'Power (in HP)',
      description: 'The power of your car in horsepower',
      minimum: 0,
      maximum: 2000
    },
    //options like LED lights, sunroof, etc. that can be added as a list
    options: {
      type: 'array',
      title: 'Options',
      description: 'Additional features or options for your car',
      items: {
        type: 'string',
        minLength: 2,
        maxLength: 50
      },
      uniqueItems: true
    },
    maintenanceHistory: {
      type: 'array',
      title: 'Maintenance History',
      description: 'List of maintenance records for the car',
      items: {
        type: 'object',
        properties: {
          date: {
            type: 'string',
            format: 'date',
            title: 'Date of Maintenance'
          },
          description: {
            type: 'string',
            title: 'Description of Work Done',
            minLength: 5,
            maxLength: 200
          }
        },
        required: ['date', 'description']
      }
    },
    //issues and wear, provide a list of known issues or wear and tear
    issuesAndWear: {
      type: 'array',
      title: 'Issues and Wear',
      description: 'List of known issues or wear and tear on the car',
      items: {
        type: 'string',
        minLength: 5,
        maxLength: 200
      },
      uniqueItems: true
    },
    //images
    exteriorImages: {
      type: 'array',
      title: 'Exterior Images',
      description: 'Images of the car\'s exterior',
      items: {
        type: 'string',
        format: 'uri',
        title: 'Image URL'
      },
      minItems: 10,
      maxItems: 20
    },
    interiorImages: {
      type: 'array',
      title: 'Interior Images',
      description: 'Images of the car\'s interior',
      items: {
        type: 'string',
        format: 'uri',
        title: 'Image URL'
      },
      minItems: 10,
      maxItems: 20
    },

    serviceDoxuments: {
      type: 'array',
      title: 'Service Documents',
      description: 'Documents related to the car\'s service history',
      items: {
        type: 'string',
        format: 'uri',
        title: 'Document URL'
      },
      minItems: 2,
      maxItems: 10
    },
    mechanicalImages: {
      type: 'array',
      title: 'Mechanical Images',
      description: 'Images of the car\'s mechanical components',
      items: {
        type: 'string',
        format: 'uri',
        title: 'Image URL'
      },
      minItems: 0,
      maxItems: 15
    }, 
    otherImages: {
      type: 'array',
      title: 'Other Images',
      description: 'Any other images related to the car',
      items: {
        type: 'string',
        format: 'uri',
        title: 'Image URL'
      },
      minItems: 0,
      maxItems: 15
    },
    //Auction settings
    thresholdPrice: {
      type: 'number',
      title: 'Threshold Price',
      description: 'The minimum price the auction has to reach',
      minimum: 1,
      maximum: 1000000
    },
    endDate: {
      type: 'string',
      title: 'End Date',
      description: 'The date and time when the auction ends',
      format: 'date-time'
    },
    //Seller information
    userID: {
      type: 'string',
      title: 'User ID',
      description: 'The ID of the user listing the car',
      minLength: 1
    }
  });
  module.exports = mongoose.model("Item", itemSchema);
 
  return (
    <h1 style={{ textAlign: 'center', marginTop: '2rem' }}>
        Hi from the ListingWizard! More things to come soon! Like this!
    </h1>
  
   
  );
}
export default ListingWizard;
