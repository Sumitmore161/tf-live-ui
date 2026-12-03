import React from 'react'
import {
  HowItWorksUI,
  HeroUI,
  Reviews,
  SearchBar,
  TopArtists,
  TrendingPackages,
  UpcomingPackages,
  WhyTravelWithUs,
  TravelForEventsUI
} from "@/Home/Sections"
import { TravelPackage } from '@/types/travelPackageType'
import { Models } from '@/prisma/contract';

interface HomeUIProps {
  events: Models.public_Event[];
}

const HomeUI = ({ events }: HomeUIProps) => {
  // console.log('Rendering HomeUI with events:', events);
  return (
    <>
      <section className='section-container'>
        <SearchBar events={events} />
      </section>
      <section className='section-container'>
        <HeroUI />
      </section>
      <section className='section-container'>
        <TravelForEventsUI events={events} />
      </section>
      <section className='section-container'>
        <UpcomingPackages events={events} />
      </section>
      <section className='section-container'>
        <WhyTravelWithUs />
      </section>
      <section className='section-container'>
        <HowItWorksUI />
      </section>
      <section className='section-container'>
        <Reviews />
      </section>
    </>
  )
}

export default HomeUI