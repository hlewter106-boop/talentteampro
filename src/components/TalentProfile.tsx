import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Edit, 
  Save, 
  X, 
  User, 
  MapPin, 
  Calendar, 
  Globe, 
  Shield, 
  Heart, 
  Briefcase,
  Camera,
  Users,
  Star,
  Phone,
  Mail,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Youtube,
  ExternalLink,
  DollarSign
} from 'lucide-react';
import { Client, TalentProfile as TalentProfileType } from '../types';

interface TalentProfileProps {
  client: Client;
  profile?: TalentProfileType;
  onBack: () => void;
  onSave: (profile: TalentProfileType) => void;
}

export default function TalentProfile({ client, profile, onBack, onSave }: TalentProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<TalentProfileType>(
    profile || {
      id: '',
      clientId: client.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  );

  const handleSave = () => {
    onSave({
      ...editedProfile,
      updatedAt: new Date().toISOString()
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedProfile(profile || {
      id: '',
      clientId: client.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    setIsEditing(false);
  };

  const updateField = (field: string, value: any) => {
    setEditedProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateNestedField = (parent: string, field: string, value: any) => {
    setEditedProfile(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent as keyof TalentProfileType],
        [field]: value
      }
    }));
  };

  const renderEditableField = (label: string, field: string, type: 'text' | 'email' | 'number' | 'date' | 'select' = 'text', options?: string[]) => {
    const value = editedProfile[field as keyof TalentProfileType] as string || '';
    
    return (
      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        {isEditing ? (
          type === 'select' ? (
            <select
              value={value}
              onChange={(e) => updateField(field, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            >
              <option value="">Select...</option>
              {options?.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          ) : (
            <input
              type={type}
              value={value}
              onChange={(e) => updateField(field, e.target.value)}
              className="mac-input w-full px-3 py-2 text-sm"
            />
          )
        ) : (
          <p className="text-sm text-gray-900">{value || 'Not specified'}</p>
        )}
      </div>
    );
  };

  const renderArrayField = (label: string, field: string, placeholder: string) => {
    const value = (editedProfile[field as keyof TalentProfileType] as string[]) || [];
    
    return (
      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        {isEditing ? (
          <textarea
            value={value.join(', ')}
            onChange={(e) => updateField(field, e.target.value.split(', ').filter(Boolean))}
            placeholder={placeholder}
            rows={2}
            className="mac-input w-full px-3 py-2 text-sm"
          />
        ) : (
          <p className="text-sm text-gray-900">{value.length > 0 ? value.join(', ') : 'Not specified'}</p>
        )}
      </div>
    );
  };

  const renderUnionField = (unionName: string, unionKey: string) => {
    const union = editedProfile.unions?.[unionKey as keyof typeof editedProfile.unions];
    
    return (
      <div className="border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3">{unionName}</h4>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            {isEditing ? (
              <input
                type="checkbox"
                checked={union?.member || false}
                onChange={(e) => updateNestedField('unions', unionKey, {
                  ...union,
                  member: e.target.checked
                })}
                className="rounded border-gray-300 text-royal-blue-600 focus:ring-royal-blue-500"
              />
            ) : (
              <div className={`w-4 h-4 rounded border-2 ${union?.member ? 'bg-royal-blue-600 border-royal-blue-600' : 'border-gray-300'}`}>
                {union?.member && <div className="w-full h-full flex items-center justify-center text-white text-xs">✓</div>}
              </div>
            )}
            <span className="text-sm text-gray-700">Member</span>
          </div>
          
          {union?.member && (
            <>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Membership Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={union.membershipNumber || ''}
                    onChange={(e) => updateNestedField('unions', unionKey, {
                      ...union,
                      membershipNumber: e.target.value
                    })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                ) : (
                  <p className="text-sm text-gray-900">{union.membershipNumber || 'Not specified'}</p>
                )}
              </div>
              
              <div>
                <label className="block text-xs text-gray-600 mb-1">Join Date</label>
                {isEditing ? (
                  <input
                    type="date"
                    value={union.joinDate || ''}
                    onChange={(e) => updateNestedField('unions', unionKey, {
                      ...union,
                      joinDate: e.target.value
                    })}
                    className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                ) : (
                  <p className="text-sm text-gray-900">
                    {union.joinDate ? new Date(union.joinDate).toLocaleDateString() : 'Not specified'}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
            <p className="text-gray-600">Talent Profile</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {isEditing ? (
            <>
              <button
                onClick={handleCancel}
                className="mac-button px-4 py-2 text-sm text-gray-700 transition-colors"
              >
                <X className="w-4 h-4 mr-2 inline" />
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors shadow-md hover:shadow-lg"
              >
                <Save className="w-4 h-4 mr-2 inline" />
                Save
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors shadow-md hover:shadow-lg"
            >
              <Edit className="w-4 h-4 mr-2 inline" />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Profile Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <User className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Personal Information</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {renderEditableField('Legal Name', 'legalName')}
            {renderEditableField('Stage Name/Credit Should Read', 'stageName')}
            {renderEditableField('Maiden Name', 'maidenName')}
            {renderEditableField('Nickname', 'nickname')}
            {renderEditableField('Birthdate', 'birthdate', 'date')}
            {renderEditableField('Birth Place', 'birthPlace')}
            {renderEditableField('Ethnicity', 'ethnicity')}
            {renderEditableField('Gender', 'gender', 'select', ['Male', 'Female', 'Non-Binary', 'Other'])}
            {renderEditableField('Preferred Pronouns', 'preferredPronouns')}
            {renderEditableField('Marital Status', 'maritalStatus', 'select', ['Single', 'Married', 'Divorced', 'Widowed', 'Domestic Partnership'])}
            {renderEditableField('Anniversary', 'anniversary', 'date')}
          </div>
        </div>

        {/* Physical Information */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Camera className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Physical Information</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {renderEditableField('Height', 'height')}
            {renderEditableField('Weight', 'weight')}
            {renderEditableField('Hair Color', 'hairColor')}
            {renderEditableField('Hair Type', 'hairType', 'select', ['Straight', 'Wavy', 'Curly', 'Coily'])}
            {renderEditableField('Hair Length', 'hairLength', 'select', ['Short', 'Medium', 'Long', 'Bald'])}
            {renderEditableField('Eye Color', 'eyeColor')}
            {renderEditableField('Handedness', 'handedness', 'select', ['Right', 'Left', 'Ambidextrous'])}
          </div>
        </div>

        {/* Clothing Sizes */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Star className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Clothing Sizes</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Shirt</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedProfile.clothingSizes?.shirt || ''}
                  onChange={(e) => updateNestedField('clothingSizes', 'shirt', e.target.value)}
                  className="mac-input w-full px-3 py-2 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.clothingSizes?.shirt || 'Not specified'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Pants</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedProfile.clothingSizes?.pants || ''}
                  onChange={(e) => updateNestedField('clothingSizes', 'pants', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.clothingSizes?.pants || 'Not specified'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Dress</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedProfile.clothingSizes?.dress || ''}
                  onChange={(e) => updateNestedField('clothingSizes', 'dress', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.clothingSizes?.dress || 'Not specified'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Shoe</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedProfile.clothingSizes?.shoe || ''}
                  onChange={(e) => updateNestedField('clothingSizes', 'shoe', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.clothingSizes?.shoe || 'Not specified'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Suit</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedProfile.clothingSizes?.suit || ''}
                  onChange={(e) => updateNestedField('clothingSizes', 'suit', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.clothingSizes?.suit || 'Not specified'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Hat</label>
              {isEditing ? (
                <input
                  type="text"
                  value={editedProfile.clothingSizes?.hat || ''}
                  onChange={(e) => updateNestedField('clothingSizes', 'hat', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.clothingSizes?.hat || 'Not specified'}</p>
              )}
            </div>
          </div>
        </div>

        {/* Physical Characterizations */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Star className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Physical Characterizations</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Tattoos</label>
              {isEditing ? (
                <textarea
                  value={editedProfile.physicalCharacterizations?.tattoos || ''}
                  onChange={(e) => updateNestedField('physicalCharacterizations', 'tattoos', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.physicalCharacterizations?.tattoos || 'Not specified'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Piercings</label>
              {isEditing ? (
                <textarea
                  value={editedProfile.physicalCharacterizations?.piercings || ''}
                  onChange={(e) => updateNestedField('physicalCharacterizations', 'piercings', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.physicalCharacterizations?.piercings || 'Not specified'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Scars</label>
              {isEditing ? (
                <textarea
                  value={editedProfile.physicalCharacterizations?.scars || ''}
                  onChange={(e) => updateNestedField('physicalCharacterizations', 'scars', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.physicalCharacterizations?.scars || 'Not specified'}</p>
              )}
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Other</label>
              {isEditing ? (
                <textarea
                  value={editedProfile.physicalCharacterizations?.other || ''}
                  onChange={(e) => updateNestedField('physicalCharacterizations', 'other', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.physicalCharacterizations?.other || 'Not specified'}</p>
              )}
            </div>
          </div>
        </div>

        {/* Health & Accessibility */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Heart className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Health & Accessibility</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {renderArrayField('Allergies', 'allergies', 'e.g., Peanuts, Shellfish, Latex')}
            {renderArrayField('Dietary Requirements', 'dietaryRequirements', 'e.g., Vegetarian, Gluten-free, Kosher')}
            {renderEditableField('Mental Disability', 'mentalDisability')}
          </div>
        </div>

        {/* Professional Information */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Briefcase className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Professional Information</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {renderEditableField('Attorney Commission Percentage', 'attorneyCommissionPercentage', 'number')}
            {renderEditableField('Manager Commission Percentage', 'managerCommissionPercentage', 'number')}
            {renderArrayField('Local Hire Cities', 'localHireCities', 'e.g., Los Angeles, New York, Atlanta')}
            {renderEditableField('Nudity Comfort Level', 'nudityComfort', 'select', ['None', 'Partial', 'Full', 'Discuss'])}
            {renderEditableField('Military Experience', 'militaryExperience')}
            {renderArrayField('Training', 'training', 'e.g., Method Acting, Voice Training, Dance')}
          </div>
        </div>

        {/* Legal & Financial Information */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Shield className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Legal & Financial</h2>
          </div>
          <div className="space-y-6">
            {/* Passport Information */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Passport Information</h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Passport Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.passportInfo?.number || ''}
                      onChange={(e) => updateNestedField('passportInfo', 'number', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.passportInfo?.number || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Country</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.passportInfo?.country || ''}
                      onChange={(e) => updateNestedField('passportInfo', 'country', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.passportInfo?.country || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Expiration Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editedProfile.passportInfo?.expirationDate || ''}
                      onChange={(e) => updateNestedField('passportInfo', 'expirationDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">
                      {editedProfile.passportInfo?.expirationDate ? new Date(editedProfile.passportInfo.expirationDate).toLocaleDateString() : 'Not specified'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Driver's License */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Driver's License</h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">License Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.driversLicense?.number || ''}
                      onChange={(e) => updateNestedField('driversLicense', 'number', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.driversLicense?.number || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">State</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.driversLicense?.state || ''}
                      onChange={(e) => updateNestedField('driversLicense', 'state', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.driversLicense?.state || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Expiration Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editedProfile.driversLicense?.expirationDate || ''}
                      onChange={(e) => updateNestedField('driversLicense', 'expirationDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">
                      {editedProfile.driversLicense?.expirationDate ? new Date(editedProfile.driversLicense.expirationDate).toLocaleDateString() : 'Not specified'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* State ID */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">State ID</h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">ID Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.stateId?.number || ''}
                      onChange={(e) => updateNestedField('stateId', 'number', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.stateId?.number || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">State</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.stateId?.state || ''}
                      onChange={(e) => updateNestedField('stateId', 'state', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.stateId?.state || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Expiration Date</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editedProfile.stateId?.expirationDate || ''}
                      onChange={(e) => updateNestedField('stateId', 'expirationDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">
                      {editedProfile.stateId?.expirationDate ? new Date(editedProfile.stateId.expirationDate).toLocaleDateString() : 'Not specified'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Citizenship */}
            {renderArrayField('Countries of Citizenship', 'citizenship', 'e.g., United States, Canada')}

            {/* Tax ID Information */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Tax ID Information</h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">SSN</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.taxId?.ssn || ''}
                      onChange={(e) => updateNestedField('taxId', 'ssn', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.taxId?.ssn ? '***-**-****' : 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">EIN</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.taxId?.ein || ''}
                      onChange={(e) => updateNestedField('taxId', 'ein', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.taxId?.ein || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">ITIN</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.taxId?.itin || ''}
                      onChange={(e) => updateNestedField('taxId', 'itin', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.taxId?.itin || 'Not specified'}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Loan Out Corp */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Loan Out Corporation</h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Company Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.loanOutCorp?.name || ''}
                      onChange={(e) => updateNestedField('loanOutCorp', 'name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.loanOutCorp?.name || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">EIN</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.loanOutCorp?.ein || ''}
                      onChange={(e) => updateNestedField('loanOutCorp', 'ein', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.loanOutCorp?.ein || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Address</label>
                  {isEditing ? (
                    <textarea
                      value={editedProfile.loanOutCorp?.address || ''}
                      onChange={(e) => updateNestedField('loanOutCorp', 'address', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.loanOutCorp?.address || 'Not specified'}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Union Information */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Users className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Union Information</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {renderUnionField('SAG-AFTRA', 'sagAftra')}
            {renderUnionField('Actors Equity Association', 'actorsEquity')}
            {renderUnionField('ACTRA', 'actra')}
            {renderUnionField('British Equity', 'britishEquity')}
            {renderUnionField('AGVA', 'agva')}
            {renderUnionField('AGMA', 'agma')}
            {renderUnionField('MEAA', 'meaa')}
            {renderUnionField('SDC', 'sdc')}
            {renderUnionField('DGA', 'dga')}
          </div>
        </div>

        {/* Personal Interests */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Heart className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Personal Interests</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {renderArrayField('Hobbies', 'hobbies', 'e.g., Photography, Hiking, Cooking')}
            {renderArrayField('Causes', 'causes', 'e.g., Environmental Protection, Animal Rights')}
          </div>
        </div>

        {/* Contact & Social Media */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <Globe className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Contact & Social Media</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {renderEditableField('Dummy/Alternate Email', 'dummyEmail', 'email')}
            
            <div className="space-y-3">
              <h3 className="font-medium text-gray-900">Social Media</h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Instagram</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.socialMedia?.instagram || ''}
                      onChange={(e) => updateNestedField('socialMedia', 'instagram', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.socialMedia?.instagram || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Twitter</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.socialMedia?.twitter || ''}
                      onChange={(e) => updateNestedField('socialMedia', 'twitter', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.socialMedia?.twitter || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Facebook</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.socialMedia?.facebook || ''}
                      onChange={(e) => updateNestedField('socialMedia', 'facebook', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.socialMedia?.facebook || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">TikTok</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.socialMedia?.tiktok || ''}
                      onChange={(e) => updateNestedField('socialMedia', 'tiktok', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.socialMedia?.tiktok || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">LinkedIn</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.socialMedia?.linkedin || ''}
                      onChange={(e) => updateNestedField('socialMedia', 'linkedin', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.socialMedia?.linkedin || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">YouTube</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.socialMedia?.youtube || ''}
                      onChange={(e) => updateNestedField('socialMedia', 'youtube', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.socialMedia?.youtube || 'Not specified'}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-sm font-medium text-gray-700">Website</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.socialMedia?.website || ''}
                      onChange={(e) => updateNestedField('socialMedia', 'website', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    />
                  ) : (
                    <p className="text-sm text-gray-900">{editedProfile.socialMedia?.website || 'Not specified'}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Accounting Information */}
        <div className="mac-card p-6">
          <div className="flex items-center mb-4">
            <DollarSign className="w-5 h-5 text-royal-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Accounting</h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {/* Performance Metrics */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <span className="text-xl font-bold text-slate-900">{client.totalBookings}</span>
                </div>
                <p className="text-sm text-slate-600">Total Bookings</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <span className="text-xl font-bold text-slate-900">${(client.totalEarnings / 1000).toFixed(0)}K</span>
                </div>
                <p className="text-sm text-slate-600">Total Earnings</p>
              </div>
            </div>

            {/* Splits & Notes */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Splits & Notes</label>
              {isEditing ? (
                <textarea
                  value={editedProfile.accounting?.splitsAndNotes || ''}
                  onChange={(e) => updateNestedField('accounting', 'splitsAndNotes', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  placeholder="Commission splits, payment arrangements, special notes..."
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.accounting?.splitsAndNotes || 'Not specified'}</p>
              )}
            </div>

            {/* Setup & Check Addressing */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Setup & Check Addressing</label>
              {isEditing ? (
                <textarea
                  value={editedProfile.accounting?.setupAndCheckAddressing || ''}
                  onChange={(e) => updateNestedField('accounting', 'setupAndCheckAddressing', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  placeholder="Payment setup details, check mailing address, payment preferences..."
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.accounting?.setupAndCheckAddressing || 'Not specified'}</p>
              )}
            </div>

            {/* Direct Deposit */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Direct Deposit</label>
              {isEditing ? (
                <textarea
                  value={editedProfile.accounting?.directDeposit || ''}
                  onChange={(e) => updateNestedField('accounting', 'directDeposit', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  placeholder="Bank account details, routing information, direct deposit preferences..."
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.accounting?.directDeposit || 'Not specified'}</p>
              )}
            </div>

            {/* Earnings & Bookings */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Earnings & Bookings</label>
              {isEditing ? (
                <textarea
                  value={editedProfile.accounting?.earningsAndBookings || ''}
                  onChange={(e) => updateNestedField('accounting', 'earningsAndBookings', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  placeholder="Detailed earnings history, booking notes, payment tracking..."
                />
              ) : (
                <p className="text-sm text-gray-900">{editedProfile.accounting?.earningsAndBookings || 'Not specified'}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}