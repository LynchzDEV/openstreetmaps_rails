class MapsController < ApplicationController
  def index
    # Sample locations in Thailand with custom pins
    @locations = [
      {
        id: 1,
        name: "Grand Palace",
        lat: 13.7500,
        lng: 100.4910,
        description: "Historic royal palace complex in Bangkok",
        pin_type: "landmark"
      },
      {
        id: 2,
        name: "Chatuchak Park",
        lat: 13.7970,
        lng: 100.5510,
        description: "Large public park in Bangkok",
        pin_type: "park"
      },
      {
        id: 3,
        name: "Rama VIII Bridge",
        lat: 13.7780,
        lng: 100.5030,
        description: "Beautiful cable-stayed bridge over Chao Phraya River",
        pin_type: "bridge"
      },
      {
        id: 4,
        name: "Wat Pho Temple",
        lat: 13.7465,
        lng: 100.4927,
        description: "Historic Buddhist temple famous for reclining Buddha",
        pin_type: "temple"
      },
      {
        id: 5,
        name: "Chatuchak Weekend Market",
        lat: 13.7998,
        lng: 100.5500,
        description: "One of the world's largest weekend markets",
        pin_type: "market"
      },
      {
        id: 6,
        name: "Jim Thompson House",
        lat: 13.7462,
        lng: 100.5311,
        description: "Traditional Thai house and museum",
        pin_type: "museum"
      }
    ]
  end
end
